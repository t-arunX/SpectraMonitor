import 'package:flutter/material.dart';

class FileExplorerTab extends StatefulWidget {
  final Future<Map<String, dynamic>?> Function(String method, [Map<String, dynamic>? args]) callExtension;

  const FileExplorerTab({super.key, required this.callExtension});

  @override
  State<FileExplorerTab> createState() => _FileExplorerTabState();
}

class _FileExplorerTabState extends State<FileExplorerTab> {
  String? _currentPath;
  List<Map<String, dynamic>> _files = [];
  List<Map<String, dynamic>> _roots = [];
  bool _isLoading = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _fetchRoots();
  }

  Future<void> _fetchRoots() async {
    setState(() => _isLoading = true);
    try {
      final response = await widget.callExtension('ext.files.roots');
      if (response != null) {
        setState(() {
          _roots = (response['roots'] as List).cast<Map<String, dynamic>>();
          if (_roots.isNotEmpty && _currentPath == null) {
             _navigate(_roots.first['path']);
          }
        });
      }
    } catch (e) {
      setState(() => _error = e.toString());
    } finally {
      setState(() => _isLoading = false);
    }
  }

  Future<void> _navigate(String path) async {
    setState(() {
       _isLoading = true;
       _error = null;
    });
    
    try {
      final response = await widget.callExtension('ext.files.list', {'path': path});
      if (response != null) {
        setState(() {
          _currentPath = response['currentPath'];
          _files = (response['files'] as List).cast<Map<String, dynamic>>();
        });
      }
    } catch (e) {
      if (mounted) {
         ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Failed to open: $e'), backgroundColor: Colors.red));
      }
    } finally {
      setState(() => _isLoading = false);
    }
  }

  Future<void> _openFile(String path) async {
    setState(() => _isLoading = true);
    try {
      final response = await widget.callExtension('ext.files.read', {'path': path});
      if (response != null) {
        _showEditor(path, response['content'] as String);
      }
    } catch (e) {
      if (mounted) {
         ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Failed to read file: $e'), backgroundColor: Colors.red));
      }
    } finally {
      setState(() => _isLoading = false);
    }
  }
  
  void _showEditor(String path, String content) {
    final controller = TextEditingController(text: content);
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('Edit ${path.split('/').last}'),
        content: SizedBox(
          width: 800,
          height: 600,
          child: TextField(
            controller: controller,
            maxLines: null,
            style: const TextStyle(fontFamily: 'monospace', fontSize: 13),
            decoration: const InputDecoration(border: OutlineInputBorder()),
          ),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
          ElevatedButton(
            onPressed: () async {
              await _saveFile(path, controller.text);
              if (mounted) Navigator.pop(context);
            },
            child: const Text('Save'),
          ),
        ],
      ),
    );
  }
  
  Future<void> _saveFile(String path, String content) async {
     try {
       await widget.callExtension('ext.files.write', {'path': path, 'content': content});
       if (mounted) {
         ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('File saved'), backgroundColor: Colors.green));
       }
     } catch (e) {
       if (mounted) {
         ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Save failed: $e'), backgroundColor: Colors.red));
       }
     }
  }
  
  Future<void> _deleteItem(String path) async {
     try {
       await widget.callExtension('ext.files.delete', {'path': path});
       if (mounted) {
         ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Item deleted'), backgroundColor: Colors.green));
         if (_currentPath != null) _navigate(_currentPath!);
       }
     } catch (e) {
       if (mounted) {
         ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Delete failed: $e'), backgroundColor: Colors.red));
       }
     }
  }

  Future<void> _createItem(String name, String type) async {
     if (_currentPath == null) return;
     String sep = _currentPath!.contains('\\') ? '\\' : '/';
     final path = '$_currentPath$sep$name';
     
     try {
       await widget.callExtension('ext.files.create', {'path': path, 'type': type});
       if (mounted) {
         ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Created successfully'), backgroundColor: Colors.green));
         _navigate(_currentPath!);
       }
     } catch (e) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Create failed: $e'), backgroundColor: Colors.red));
        }
     }
  }

  Future<void> _renameItem(String oldPath, String newName) async {
    final lastSep = oldPath.lastIndexOf('/');
    final lastSepWin = oldPath.lastIndexOf('\\');
    final index = lastSep > lastSepWin ? lastSep : lastSepWin;
    
    String newPath;
    if (index == -1) {
       newPath = newName; 
    } else {
       newPath = '${oldPath.substring(0, index + 1)}$newName';
    }

    try {
       await widget.callExtension('ext.files.rename', {'oldPath': oldPath, 'newPath': newPath});
       if (mounted) {
         ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Renamed successfully'), backgroundColor: Colors.green));
         if (_currentPath != null) _navigate(_currentPath!);
       }
     } catch (e) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Rename failed: $e'), backgroundColor: Colors.red));
        }
     }
  }

  void _showCreateDialog(String type) {
    final controller = TextEditingController();
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('New $type'),
        content: TextField(
          controller: controller,
          decoration: InputDecoration(labelText: 'Name', border: const OutlineInputBorder()),
          autofocus: true,
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
          ElevatedButton(
            onPressed: () {
               if (controller.text.isNotEmpty) {
                 Navigator.pop(context);
                 _createItem(controller.text, type);
               }
            },
            child: const Text('Create'),
          ),
        ],
      ),
    );
  }

  void _showRenameDialog(Map<String, dynamic> file) {
    final oldName = file['name'] as String;
    final controller = TextEditingController(text: oldName);
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Rename'),
        content: TextField(
          controller: controller,
          decoration: const InputDecoration(labelText: 'New Name', border: OutlineInputBorder()),
          autofocus: true,
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
          ElevatedButton(
            onPressed: () {
               if (controller.text.isNotEmpty && controller.text != oldName) {
                 Navigator.pop(context);
                 _renameItem(file['path'], controller.text);
               }
            },
            child: const Text('Rename'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading && _currentPath == null) {
       return const Center(child: CircularProgressIndicator());
    }
    
    if (_error != null && _currentPath == null) {
      return Center(child: Text('Error: $_error', style: const TextStyle(color: Colors.red)));
    }
    
    return Column(
      children: [
        // Toolbar / Breadcrumbs
        Container(
          padding: const EdgeInsets.all(8),
          color: const Color(0xFF1E1E2E), // Match scheme
          child: Row(
            children: [
              IconButton(icon: const Icon(Icons.arrow_upward), onPressed: () async {
                 if (_currentPath != null) {
                    // Navigate up logic could be better but handled by user clicking parent path in widget or backend logic
                    // If we assume standard path sep:
                    // But for now user asked to package it, logic remains same.
                 }
              }),
              const SizedBox(width: 8),
              Expanded(
                child: Text(_currentPath ?? 'Loading...', style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.white70)),
              ),
              IconButton(icon: const Icon(Icons.refresh), onPressed: () {
                if (_currentPath != null) _navigate(_currentPath!);
              }),
              IconButton(
                icon: const Icon(Icons.create_new_folder),
                onPressed: () => _showCreateDialog('directory'),
                tooltip: 'New Folder',
              ),
              IconButton(
                icon: const Icon(Icons.note_add),
                onPressed: () => _showCreateDialog('file'),
                tooltip: 'New File',
              ),
            ],
          ),
        ),
        
        // Roots bar
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: _roots.map((root) => Padding(
              padding: const EdgeInsets.symmetric(horizontal: 4.0),
              child: ActionChip(
                label: Text(root['name']), 
                onPressed: () => _navigate(root['path']),
                backgroundColor: _currentPath?.startsWith(root['path']) == true ? Colors.teal : null,
              ),
            )).toList(),
          ),
        ),
        
        const Divider(height: 1),
        
        // File List
        Expanded(
          child: ListView.builder(
            itemCount: _files.length,
            itemBuilder: (context, index) {
              final file = _files[index];
              final isDir = file['type'] == 'directory';
              return ListTile(
                leading: Icon(isDir ? Icons.folder : Icons.insert_drive_file, color: isDir ? Colors.amber : Colors.blueGrey),
                title: Text(file['name'] ?? ''),
                subtitle: Text(isDir ? '' : '${file['size']} bytes'),
                onTap: () {
                  if (isDir) {
                    _navigate(file['path']);
                  } else {
                    _openFile(file['path']);
                  }
                },
                trailing: PopupMenuButton<String>(
                  onSelected: (value) {
                    if (value == 'rename') {
                      _showRenameDialog(file);
                    } else if (value == 'delete') {
                      showDialog(
                        context: context,
                        builder: (ctx) => AlertDialog(
                          title: const Text('Delete?'),
                          content: Text('Are you sure you want to delete ${file['name']}?'),
                          actions: [
                            TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
                            TextButton(onPressed: () {
                               Navigator.pop(ctx);
                               _deleteItem(file['path']);
                            }, child: const Text('Delete', style: TextStyle(color: Colors.red))),
                          ],
                        ),
                      );
                    }
                  },
                  itemBuilder: (context) => [
                    const PopupMenuItem(value: 'rename', child: Text('Rename')),
                    const PopupMenuItem(value: 'delete', child: Text('Delete', style: TextStyle(color: Colors.red))),
                  ],
                ),
              );
            },
          ),
        ),
      ],
    );
  }
}
