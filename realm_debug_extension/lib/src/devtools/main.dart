import 'dart:async';
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:devtools_extensions/devtools_extensions.dart';
import 'package:devtools_app_shared/service.dart';
import 'utils/row_highlighter.dart';


void main() {
  runApp(const RealmInspectorApp());
}

class RealmInspectorApp extends StatelessWidget {
  const RealmInspectorApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Realm Inspector',
      debugShowCheckedModeBanner: false,
      theme: ThemeData.dark().copyWith(
        colorScheme: ColorScheme.dark(
          primary: const Color(0xFF6C63FF),
          secondary: const Color(0xFF03DAC6),
          surface: const Color(0xFF1E1E2E),
          background: const Color(0xFF121218),
          error: const Color(0xFFCF6679),
        ),
        scaffoldBackgroundColor: const Color(0xFF121218),
        cardColor: const Color(0xFF1E1E2E),
        dividerColor: const Color(0xFF2D2D3D),
      ),
      home: const DevToolsExtension(
        child: RealmInspectorScreen(),
      ),
    );
  }
}

class RealmInspectorScreen extends StatefulWidget {
  const RealmInspectorScreen({super.key});

  @override
  State<RealmInspectorScreen> createState() => _RealmInspectorScreenState();
}

class _RealmInspectorScreenState extends State<RealmInspectorScreen> {
  // Realm info
  Map<String, dynamic>? _realmInfo;
  
  // Schema state
  List<Map<String, dynamic>> _schemaDetails = [];
  List<String> _schemas = [];
  // Theme State
  bool _isDarkTheme = true;
  // Color get _cBg => _isDarkTheme ? const Color(0xFF121218) : const Color(0xFFFAFAFA); // Unused
  Color get _cSurface => _isDarkTheme ? const Color(0xFF1E1E2E) : Colors.white;
  Color get _cSurface2 => _isDarkTheme ? const Color(0xFF2D2D3D) : const Color(0xFFF0F0F0); 
  Color get _cBorder => _isDarkTheme ? const Color(0xFF2D2D3D) : const Color(0xFFE0E0E0);
  Color get _cText => _isDarkTheme ? Colors.white : const Color(0xFF212121);
  Color get _cTextSec => _isDarkTheme ? Colors.white70 : const Color(0xFF757575);
  Color get _cAccent => const Color(0xFF6C63FF);
  Color get _cSecondary => _isDarkTheme ? const Color(0xFF03DAC6) : const Color(0xFF018786);

  String? _selectedSchema;
  int _schemaVersion = 0;
  
  // Objects state
  List<Map<String, dynamic>> _objects = [];
  List<Map<String, dynamic>> _propertyInfo = [];
  List<String> _properties = [];
  int _totalCount = 0;
  int _offset = 0;
  final int _limit = 50;
  bool _hasPrimaryKey = true;
  
  // Search & Filter state
  final TextEditingController _searchController = TextEditingController();
  final TextEditingController _customQueryController = TextEditingController(); // Added
  final TextEditingController _schemaSearchController = TextEditingController();
  // final ScrollController _scrollController = ScrollController(); // Unused
  bool _isCustomQueryMode = false; // Added
  String? _searchProperty;
  
  // Sorting state
  String? _sortProperty;
  bool _sortAscending = true;
  
  // UI state
  String? _error;
  bool _isLoading = false;
  bool _isLoadingObjects = false;
  bool _liveMode = false;
  Timer? _liveTimer;
  
  // Change notifications (currently unused)
  // List<Map<String, dynamic>> _changeLog = [];
  // bool _showChangeLog = false;
  
  // Edit state
  final TextEditingController _editController = TextEditingController();
  
  // Add object state
  final Map<String, TextEditingController> _addControllers = {};
  
  // NEW: Recent collections tracking
  final List<String> _recentCollections = [];
  final int _maxRecentCollections = 5;
  
  // NEW: Column visibility
  Set<String> _visibleColumns = {};
  bool _showColumnSelector = false;
  
  // NEW: Details sidebar
  Map<String, dynamic>? _selectedObjectDetails;
  bool _showDetailsSidebar = false;
  
  // NEW: Row highlighting (TODO: implement condition-based highlighting)
  // Map<String, Color> _rowHighlightConditions = {};
  
  // NEW: Keyboard shortcuts
  final FocusNode _focusNode = FocusNode();
  int _selectedRowIndex = -1;
  bool _showKeyboardHelp = false;
  
  // NEW: Row highlighting (using modular utility)
  final RowHighlighter _rowHighlighter = RowHighlighter();
  
  // NEW: Batch Operations State
  final Set<int> _selectedIndices = {}; // Indices of selected rows
  bool _isAllSelected = false;
  
  // NEW: Live Update Debugging
  DateTime? _lastUpdated;

  @override
  void initState() {
    super.initState();
    _initNotificationListener();
    _fetchSchemas(); // Initial fetch
  }
  
  // NEW: Toggle row selection
  void _toggleRowSelection(int index) {
    setState(() {
      if (_selectedIndices.contains(index)) {
        _selectedIndices.remove(index);
      } else {
        _selectedIndices.add(index);
      }
      _isAllSelected = _objects.isNotEmpty && _selectedIndices.length == _objects.length;
    });
  }
  
  // NEW: Toggle all selection
  void _toggleSelectAll() {
    setState(() {
      _isAllSelected = !_isAllSelected;
      _selectedIndices.clear();
      if (_isAllSelected) {
        for (int i = 0; i < _objects.length; i++) {
          _selectedIndices.add(i);
        }
      }
    });
  }
  
  // NEW: Batch Delete
  Future<void> _deleteSelectedObjects() async {
    if (_selectedIndices.isEmpty) return;
    
    final count = _selectedIndices.length;
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: const Color(0xFF1E1E2E),
        title: Text('Delete $count Objects?', style: const TextStyle(color: Colors.white)),
        content: Text(
          'Are you sure you want to delete the selected objects? This cannot be undone.',
          style: const TextStyle(color: Colors.white70),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Cancel', style: TextStyle(color: Colors.white54)),
          ),
          ElevatedButton(
            onPressed: () => Navigator.pop(context, true),
            style: ElevatedButton.styleFrom(backgroundColor: Colors.red),
            child: const Text('Delete', style: TextStyle(color: Colors.white)),
          ),
        ],
      ),
    );
    
    if (confirmed != true) return;
    
    try {
      // Find PKs or indices for selected items
      // We sort descending to avoid index shifting issues if we delete by index
      final sortedIndices = _selectedIndices.toList()..sort((a, b) => b.compareTo(a));
      
      int successCount = 0;
      
      // Show progress indicator
      setState(() => _isLoadingObjects = true);
      
      // TODO: Ideally we should use a batch delete extension method
      // For now, we'll iterate. It might be slow for many items.
      for (final index in sortedIndices) {
        final obj = _objects[index];
        final objIndex = obj['_index'] as int? ?? index;
        final pkName = _propertyInfo.firstWhere((p) => p['primaryKey'] == true, orElse: () => {})['name'] as String?;
        final pkValue = pkName != null ? obj[pkName]?.toString() : null;
        
        final args = <String, String>{
          'className': _selectedSchema!,
          ..._getFilterParams(),
        };
        
        if (pkValue != null) {
          args['primaryKey'] = pkValue;
        } else {
          args['objectIndex'] = objIndex.toString();
        }
        
        final response = await _callExtension('ext.realm.deleteObject', args);
        if (response?['success'] == true) successCount++;
      }
      
      _showSnackBar('Deleted $successCount objects', Colors.orange);
      
      // Clear selection and refresh
      setState(() {
        _selectedIndices.clear();
        _isAllSelected = false;
      });
      _fetchObjects(_selectedSchema!);
      
    } catch (e) {
      _showSnackBar('Batch delete failed: $e', Colors.red);
      setState(() => _isLoadingObjects = false);
    }
  }
  
  void _initNotificationListener() {
    // developer.postEvent('realm_extension.subscribe', {});
    // Note: In a real implementation we would listen to developer.onExtensionEvent
    // But for this simplified version we'll just poll or rely on manual refresh
    // unless we can register a proper stream listener
  }

  @override
  void dispose() {
    _liveTimer?.cancel();
    _editController.dispose();
    _searchController.dispose();
    _customQueryController.dispose();
    for (final c in _addControllers.values) {
      c.dispose();
    }
    super.dispose();
  }

  void _toggleLiveMode() {
    setState(() {
      _liveMode = !_liveMode;
    });
    
    if (_liveMode) {
      _liveTimer = Timer.periodic(const Duration(seconds: 2), (_) {
        if (_selectedSchema != null) {
          _fetchObjects(_selectedSchema!, silent: true);
        }
      });
    } else {
      _liveTimer?.cancel();
      _liveTimer = null;
    }
  }
  
  Future<void> _fetchRealmInfo() async {
    try {
      final response = await _callExtension('ext.realm.getInfo');
      if (response != null) {
        setState(() {
          _realmInfo = response;
        });
      }
    } catch (e) {
      // Ignore
    }
  }

  int _retryCount = 0;

  Future<void> _fetchSchemas() async {
    if (!mounted) return;

    setState(() {
      _isLoading = true;
      if (_retryCount == 0) _error = null;
    });

    try {
      final response = await _callExtension('ext.realm.getSchema');
      if (response != null) {
        _retryCount = 0;
        setState(() {
          _schemas = (response['schemas'] as List).map((e) => e.toString()).toList()..sort();
          _schemaDetails = (response['schemaDetails'] as List?)?.cast<Map<String, dynamic>>() ?? [];
          _schemaVersion = response['schemaVersion'] ?? 0;
        });
        _fetchRealmInfo();
      } else {
        throw Exception('No response from extension');
      }
    } catch (e) {
      if (_retryCount < 5 && mounted) {
        _retryCount++;
        await Future.delayed(const Duration(seconds: 1));
        _fetchSchemas();
        return;
      }
      setState(() => _error = e.toString());
    } finally {
      if (_retryCount == 0 || _error != null) {
         setState(() => _isLoading = false);
      }
    }
  }
  
  Future<void> _exportData() async {
    try {
      final response = await _callExtension('ext.realm.export', {
        if (_selectedSchema != null) 'className': _selectedSchema!,
      });
      
      if (response != null) {
        // In a web context, we'd trigger a download. 
        // For now, we'll copy to clipboard or show a success message
        final jsonStr = jsonEncode(response);
        await Clipboard.setData(ClipboardData(text: jsonStr));
        _showSnackBar('Exported data copied to clipboard (${jsonStr.length} chars)', Colors.green);
      }
    } catch (e) {
      _showSnackBar('Export failed: $e', Colors.red);
    }
  }

  Future<void> _importData(String className, String jsonContent) async {
    try {
      _showSnackBar('Importing...', Colors.blue);
      final response = await _callExtension('ext.realm.import', {
        'className': className,
        'jsonContent': jsonContent,
      });

      if (response != null && response['success'] == true) {
        final count = response['count'];
        _showSnackBar('Successfully imported $count objects', Colors.green);
        _fetchObjects(className);
      } else {
         _showSnackBar('Import failed', Colors.red);
      }
    } catch (e) {
       _showSnackBar('Import error: $e', Colors.red);
    }
  }

  Future<void> _showImportDialog(String className) async {
    final controller = TextEditingController();
    
    await showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: const Color(0xFF1E1E2E),
        title: Text('Import into $className', style: const TextStyle(color: Colors.white)),
        content: SizedBox(
          width: 600,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
               const Text(
                 'Paste JSON array of objects to import. If primary key matches, it will update existing objects.',
                 style: TextStyle(color: Colors.white70, fontSize: 13),
               ),
               const SizedBox(height: 12),
               TextField(
                 controller: controller,
                 maxLines: 15,
                 style: const TextStyle(fontFamily: 'monospace', fontSize: 12, color: Colors.white),
                 decoration: const InputDecoration(
                   border: OutlineInputBorder(),
                   hintText: '[{"field": "value"}, ...]',
                   hintStyle: TextStyle(color: Colors.white24),
                   filled: true,
                   fillColor: Color(0xFF2D2D3D),
                 ),
               ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel', style: TextStyle(color: Colors.white70)),
          ),
          ElevatedButton(
            onPressed: () async {
              if (controller.text.isEmpty) return;
              Navigator.pop(context);
              try {
                 jsonDecode(controller.text);
              } catch (e) {
                 _showSnackBar('Invalid JSON: $e', Colors.red);
                 return;
              }
              await _importData(className, controller.text);
            },
            style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFF6C63FF)),
            child: const Text('Import', style: TextStyle(color: Colors.white)),
          ),
        ],
      ),
    );
  }

  Future<void> _showFilterBuilderDialog() async {
    if (_properties.isEmpty) return;
    
    // Conditions state
    List<Map<String, String>> conditions = [{'field': _properties.first, 'op': 'CONTAINS', 'val': ''}];
    
    await showDialog(
      context: context,
      builder: (context) => StatefulBuilder(
        builder: (context, setDialogState) {
          return AlertDialog(
            backgroundColor: const Color(0xFF1E1E2E), // We'll fix theme later
            title: const Text('Filter Builder', style: TextStyle(color: Colors.white)),
            content: SizedBox(
               width: 700,
               height: 400,
               child: Column(
                 children: [
                   Expanded(
                     child: ListView.builder(
                       itemCount: conditions.length,
                       itemBuilder: (context, index) {
                         final cond = conditions[index];
                         return Padding(
                           padding: const EdgeInsets.only(bottom: 8.0),
                           child: Row(
                             children: [
                               // Field
                               DropdownButton<String>(
                                 value: _properties.contains(cond['field']) ? cond['field'] : _properties.first,
                                 items: _properties.map((p) => DropdownMenuItem(value: p, child: Text(p, style: const TextStyle(color: Colors.white)))).toList(),
                                 onChanged: (v) => setDialogState(() => cond['field'] = v!),
                                 dropdownColor: const Color(0xFF2D2D3D),
                                 underline: Container(),
                               ),
                               const SizedBox(width: 8),
                               // Operator
                               DropdownButton<String>(
                                 value: cond['op'],
                                 items: ['==', '!=', 'CONTAINS', 'BEGINSWITH', '>', '<'].map((o) => DropdownMenuItem(value: o, child: Text(o, style: const TextStyle(color: Colors.white)))).toList(),
                                 onChanged: (v) => setDialogState(() => cond['op'] = v!),
                                 dropdownColor: const Color(0xFF2D2D3D),
                                 underline: Container(),
                               ),
                               const SizedBox(width: 8),
                               // Value
                               Expanded(
                                 child: TextFormField(
                                   initialValue: cond['val'],
                                   decoration: const InputDecoration(
                                     hintText: 'Value', 
                                     hintStyle: TextStyle(color: Colors.white24),
                                     fillColor: Color(0xFF2D2D3D),
                                     filled: true,
                                     border: OutlineInputBorder(),
                                     contentPadding: EdgeInsets.symmetric(horizontal: 8, vertical: 0),
                                   ),
                                   style: const TextStyle(color: Colors.white),
                                   onChanged: (v) => cond['val'] = v,
                                 ),
                               ),
                               IconButton(
                                 icon: const Icon(Icons.remove_circle, color: Colors.redAccent),
                                 onPressed: () => setDialogState(() => conditions.removeAt(index)),
                               )
                             ],
                           ),
                         );
                       },
                     ),
                   ),
                   TextButton.icon(
                      icon: const Icon(Icons.add),
                      label: const Text('Add Condition'),
                      onPressed: () => setDialogState(() => conditions.add({'field': _properties.first, 'op': 'CONTAINS', 'val': ''})),
                   ),
                 ],
               ),
            ),
            actions: [
               TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel', style: TextStyle(color: Colors.white70))),
               ElevatedButton(
                  onPressed: () {
                     final queryParts = conditions.where((c) => c['val']!.isNotEmpty).map((c) {
                        final val = c['val'] ?? '';
                        final op = c['op'];
                        final field = c['field'];
                        // Quote strings
                         final info = _propertyInfo.firstWhere((p) => p['name'] == field, orElse: () => {});
                         final propType = info['type']?.toString() ?? 'string';
                        final isString = propType.contains('string');
                        final formattedVal = (isString && !val.startsWith('"')) ? '"$val"' : val;
                        return '$field $op $formattedVal';
                     });
                     
                     if (queryParts.isNotEmpty) {
                        final query = queryParts.join(' AND ');
                         setState(() {
                            _customQueryController.text = query;
                            _isCustomQueryMode = true;
                         });
                         _fetchObjects(_selectedSchema!);
                     }
                     Navigator.pop(context);
                  },
                  style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFF6C63FF)),
                  child: const Text('Apply', style: TextStyle(color: Colors.white)),
               )
            ],
          );
        },
      ),
    );
  }

  Future<void> _showGlobalSearchDialog() async {
    final controller = TextEditingController();
    List<Map<String, dynamic>>? results;
    bool searching = false;
    String? error;

    await showDialog(
      context: context,
      builder: (context) => StatefulBuilder(
        builder: (context, setDialogState) {
          void search() async {
            if (controller.text.isEmpty) return;
            setDialogState(() { searching = true; error = null; results = null; });
            try {
               final response = await _callExtension('ext.realm.globalSearch', {'query': controller.text});
               if (response != null && response['results'] != null) {
                  final list = (response['results'] as List).cast<Map<String, dynamic>>();
                  setDialogState(() { results = list; searching = false; });
               } else {
                  setDialogState(() { error = 'No response'; searching = false; });
               }
            } catch (e) {
               setDialogState(() { error = e.toString(); searching = false; });
            }
          }

          return AlertDialog(
            backgroundColor: _cSurface,
            title: Text('Global Search', style: TextStyle(color: _cText)),
            content: SizedBox(
               width: 600,
               height: 500,
               child: Column(
                 children: [
                    Row(
                       children: [
                          Expanded(
                             child: TextField(
                                controller: controller,
                                style: TextStyle(color: _cText),
                                decoration: InputDecoration(
                                   hintText: 'Search all collections...',
                                   hintStyle: TextStyle(color: _cTextSec),
                                   filled: true,
                                   fillColor: _cSurface2,
                                   border: OutlineInputBorder(borderSide: BorderSide(color: _cBorder)),
                                ),
                                onSubmitted: (_) => search(),
                             ),
                          ),
                          const SizedBox(width: 8),
                          ElevatedButton(
                             onPressed: searching ? null : search,
                             style: ElevatedButton.styleFrom(backgroundColor: _cAccent),
                             child: searching ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white)) : const Text('Search', style: TextStyle(color: Colors.white)),
                          )
                       ],
                    ),
                    const SizedBox(height: 16),
                    if (error != null) Text(error!, style: const TextStyle(color: Colors.red)),
                    if (results != null)
                      if (results!.isEmpty)
                         Text('No matches found.', style: TextStyle(color: _cTextSec))
                      else
                         Expanded(
                            child: ListView.builder(
                               itemCount: results!.length,
                               itemBuilder: (context, index) {
                                  final group = results![index];
                                  final className = group['className'] as String;
                                  final matches = (group['matches'] as List).cast<Map<String, dynamic>>();
                                  
                                  return Column(
                                     crossAxisAlignment: CrossAxisAlignment.start,
                                     children: [
                                        Padding(
                                           padding: const EdgeInsets.symmetric(vertical: 8),
                                           child: Text(className, style: TextStyle(color: _cAccent, fontWeight: FontWeight.bold)),
                                        ),
                                        ...matches.map((m) => ListTile(
                                           title: Text(m['display'] ?? '', style: TextStyle(color: _cText)),
                                           subtitle: Text(m['summary'] ?? '', style: TextStyle(color: _cTextSec, fontSize: 12)),
                                           dense: true,
                                           contentPadding: const EdgeInsets.only(left: 16),
                                           onTap: () {
                                              Navigator.pop(context);
                                              _selectSchema(className);
                                              setState(() {
                                                 _isCustomQueryMode = false;
                                                 _searchController.text = m['display']; 
                                              });
                                              _fetchObjects(className);
                                           },
                                        )),
                                        const Divider(),
                                     ],
                                  );
                               },
                            ),
                         ),
                 ],
               ),
            ),
            actions: [
               TextButton(onPressed: () => Navigator.pop(context), child: const Text('Close')),
            ],
          );
        }
      ),
    );
  }
  
  void _selectSchema(String className) {
    if (_schemas.contains(className)) {
      setState(() {
        _selectedSchema = className;
        _offset = 0;
        _error = null;
        _searchController.clear();
        _customQueryController.clear();
        _isCustomQueryMode = false;
        _searchProperty = null;
        
        // NEW: Add to recent collections
        _addToRecentCollections(className);
      });
      // fetchObjects is called by caller usually, but logic implies we just select state.
      // But _navigateToLinkedObject called _fetchObjects.
      // _buildSidebar calls _fetchObjects.
      // Let's not call _fetchObjects here to avoid double fetch if caller does it?
      // But caller of _selectSchema in GlobalSearch calls _fetchObjects.
      // So this is fine.
    }
  }
  
  // NEW: Helper to add collection to recent list
  void _addToRecentCollections(String className) {
    _recentCollections.remove(className); // Remove if exists
    _recentCollections.insert(0, className); // Add to front
    if (_recentCollections.length > _maxRecentCollections) {
      _recentCollections.removeLast(); // Keep only max items
    }
  }
  
  void _onSort(String property) {
    setState(() {
      if (_sortProperty == property) {
        _sortAscending = !_sortAscending;
      } else {
        _sortProperty = property;
        _sortAscending = true;
      }
      _offset = 0; // Reset pagination
    });
    if (_selectedSchema != null) {
      _fetchObjects(_selectedSchema!);
    }
  }

  Future<void> _navigateToLinkedObject(String className, int index) async {
    // Switch to the target schema
    if (!_schemas.contains(className)) {
      _showSnackBar('Schema $className not found', Colors.red);
      return;
    }
    
    setState(() {
      _selectedSchema = className; 
      _offset = (index ~/ _limit) * _limit; 
      
      // Reset all filters so raw index works
      _searchController.clear();
      _searchProperty = null;
      _customQueryController.clear();
      _isCustomQueryMode = false;
      _sortProperty = null;
    });
    
    await _fetchObjects(className);
    _showSnackBar('Navigated to $className', Colors.blue);
  }

  // ... (previous methods) ...

  Map<String, String> _getFilterParams() {
    final args = <String, String>{};
     if (_isCustomQueryMode && _customQueryController.text.isNotEmpty) {
        args['customQuery'] = _customQueryController.text;
      } else if (_searchController.text.isNotEmpty) {
        args['search'] = _searchController.text;
        if (_searchProperty != null) {
          args['searchProperty'] = _searchProperty!;
        }
      }
      
      if (_sortProperty != null) {
        args['sortProperty'] = _sortProperty!;
        args['sortAscending'] = _sortAscending.toString();
      }
      return args;
  }

  Future<void> _fetchObjects(String className, {bool silent = false}) async {
    if (!mounted) return;

    if (!silent) {
      setState(() {
        _isLoadingObjects = true;
        _error = null;
      });
    }

    try {
      final args = {
        'className': className,
        'limit': _limit.toString(),
        'offset': _offset.toString(),
        ..._getFilterParams(),
      };

      final response = await _callExtension('ext.realm.getObjects', args);

      if (response != null) {
        setState(() {
          _totalCount = response['totalCount'] ?? 0;
          _hasPrimaryKey = response['hasPrimaryKey'] ?? true;
          _properties = (response['properties'] as List?)?.cast<String>() ?? [];
          _propertyInfo = (response['propertyInfo'] as List?)?.cast<Map<String, dynamic>>() ?? [];
          _objects = (response['objects'] as List?)?.map((e) => Map<String, dynamic>.from(e)).toList() ?? [];
          
          // NEW: Always show all columns by default
          _visibleColumns = Set.from(_properties);
          
          // NEW: Update last updated time and clear selection on full refresh
          _lastUpdated = DateTime.now();
          if (!silent) {
            _selectedIndices.clear();
            _isAllSelected = false;
          }
        });
      }
    } catch (e) {
      if (!silent) setState(() => _error = e.toString());
    } finally {
      if (!silent) setState(() => _isLoadingObjects = false);
    }
  }

  Future<void> _handleLinkTap(String className, int sourceIndex, String propertyName) async {
    try {
      final response = await _callExtension('ext.realm.getLinkedObject', {
        'sourceClassName': className,
        'sourceIndex': sourceIndex.toString(),
        'propertyName': propertyName,
        ..._getFilterParams(),
      });

      if (response != null) {
        if (response['found'] == true) {
          if (response['isList'] == true) {
            _showSnackBar('List navigation not yet supported', Colors.orange);
          } else {
            final targetClassName = response['targetClassName'];
            final targetIndex = response['targetIndex'] as int;
            
            if (targetIndex != -1) {
              await _navigateToLinkedObject(targetClassName, targetIndex);
            } else {
              _showSnackBar('Target object not found in collection', Colors.amber);
            }
          }
        } else {
          _showSnackBar(response['reason'] ?? 'Link resolution failed', Colors.amber);
        }
      }
    } catch (e) {
      _showSnackBar('Navigation failed: $e', Colors.red);
    }
  }

  Future<void> _updateProperty(String className, String? primaryKey, String propertyName, String value, String valueType, {int? objectIndex}) async {
    try {
      final args = <String, String>{
        'className': className,
        'propertyName': propertyName,
        'value': value,
        'valueType': valueType,
        ..._getFilterParams(), // Include filter params for correct index lookup
      };
      
      // Use objectIndex if no primary key, otherwise use primary key
      if (primaryKey != null) {
        args['primaryKey'] = primaryKey;
      } else if (objectIndex != null) {
        args['objectIndex'] = objectIndex.toString();
      }
      
      final response = await _callExtension('ext.realm.setProperty', args);

      if (response?['success'] == true) {
        _showSnackBar('Property updated successfully', Colors.green);
        _fetchObjects(className, silent: true);
      }
    } catch (e) {
      _showSnackBar('Update failed: $e', Colors.red);
    }
  }

  Future<void> _addObject(String className, Map<String, dynamic> objectData) async {
    try {
      final response = await _callExtension('ext.realm.addObject', {
        'className': className,
        'objectData': jsonEncode(objectData),
      });

      if (response?['success'] == true) {
        _showSnackBar('Object added successfully', Colors.green);
        _fetchObjects(className, silent: true);
      }
    } catch (e) {
      _showSnackBar('Add failed: $e', Colors.red);
    }
  }

  Future<void> _deleteObject(String className, String? primaryKey, {int? objectIndex}) async {
    try {
      final args = <String, String>{
        'className': className,
        ..._getFilterParams(),
      };
      
      // Use objectIndex if no primary key, otherwise use primary key
      if (primaryKey != null) {
         args['primaryKey'] = primaryKey;
      } else if (objectIndex != null) {
        args['objectIndex'] = objectIndex.toString();
      } 
      
      final response = await _callExtension('ext.realm.deleteObject', args);

      if (response?['success'] == true) {
        _showSnackBar('Object deleted', Colors.orange);
        _fetchObjects(className, silent: true);
      }
    } catch (e) {
      _showSnackBar('Delete failed: $e', Colors.red);
    }
  }

  Future<void> _deleteAll({String? className}) async {
    final args = className != null ? {'className': className} : <String, String>{};
    try {
      final response = await _callExtension('ext.realm.deleteAll', args);
      if (response?['success'] == true) {
        final msg = className != null 
            ? 'Deleted ${response?['deletedCount'] ?? 0} objects from $className'
            : 'All data flushed from Realm';
        _showSnackBar(msg, Colors.orange);
        if (className != null) {
          _fetchObjects(className, silent: true);
        }
      }
    } catch (e) {
      _showSnackBar('Delete all failed: $e', Colors.red);
    }
  }

  Future<void> _restartRealm() async {
    try {
      final response = await _callExtension('ext.realm.restart');
      if (response?['success'] == true) {
        _showSnackBar('Realm restarted successfully', Colors.green);
        _fetchSchemas();
      }
    } catch (e) {
      _showSnackBar('Restart failed: $e', Colors.red);
    }
  }

  Future<Map<String, dynamic>?> _callExtension(String method, [Map<String, dynamic>? args]) async {
    final service = serviceManager.service;
    final isolate = serviceManager.isolateManager.selectedIsolate.value 
        ?? serviceManager.isolateManager.isolates.value.firstOrNull;
    
    if (service == null || isolate == null) {
      throw 'Not connected to VM Service';
    }

    if (serviceManager.isolateManager.selectedIsolate.value == null) {
      serviceManager.isolateManager.selectIsolate(isolate);
    }

    final response = await service.callServiceExtension(
      method,
      isolateId: isolate.id,
      args: args,
    );
    return response.json;
  }

  void _showSnackBar(String message, Color color) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: color,
        duration: const Duration(seconds: 2),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: ValueListenableBuilder<ConnectedState>(
        valueListenable: serviceManager.connectedState,
        builder: (context, state, _) {
          if (!state.connected) {
            return _buildConnectingScreen();
          }

          return _buildDatabaseTab();
        },
      ),
    );
  }

  Widget _buildDatabaseTab() {
    if (_schemas.isEmpty && !_isLoading && _error == null) {
      WidgetsBinding.instance.addPostFrameCallback((_) => _fetchSchemas());
    }

    // NEW: Wrap with Focus for keyboard shortcuts
    return Focus(
      focusNode: _focusNode,
      autofocus: true,
      onKeyEvent: _handleKeyEvent,
      child: Stack(
        children: [
          Column(
            children: [
              _buildHeader(),
              Expanded(
                child: Row(
                  children: [
                    _buildSidebar(),
                    Expanded(child: _buildMainContent()),
                  ],
                ),
              ),
            ],
          ),
          // NEW: Keyboard help overlay placeholder
          if (_showKeyboardHelp) _buildKeyboardHelpOverlay(),
        ],
      ),
    );
  }

  Widget _buildConnectingScreen() {
    return Container(
      decoration: BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [
            const Color(0xFF1E1E2E),
            const Color(0xFF121218),
          ],
        ),
      ),
      child: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: const Color(0xFF6C63FF).withOpacity(0.1),
                borderRadius: BorderRadius.circular(16),
              ),
              child: const Icon(
                Icons.storage,
                size: 64,
                color: Color(0xFF6C63FF),
              ),
            ),
            const SizedBox(height: 24),
            const Text(
              'Realm Inspector',
              style: TextStyle(
                fontSize: 28,
                fontWeight: FontWeight.bold,
                color: Colors.white,
              ),
            ),
            const SizedBox(height: 8),
            const Text(
              'Connecting to VM Service...',
              style: TextStyle(color: Colors.white70),
            ),
            const SizedBox(height: 24),
            const SizedBox(
              width: 100,
              child: LinearProgressIndicator(
                backgroundColor: Color(0xFF2D2D3D),
                valueColor: AlwaysStoppedAnimation(Color(0xFF6C63FF)),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildHeader() {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      decoration: BoxDecoration(
        color: _cSurface,
        border: Border(bottom: BorderSide(color: _cBorder)),
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: _cAccent.withOpacity(0.15),
              borderRadius: BorderRadius.circular(8),
            ),
            child: Icon(Icons.storage, color: _cAccent, size: 20),
          ),
          const SizedBox(width: 12),
          Text(
            'Realm Inspector',
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.bold,
              color: _cText,
            ),
          ),
          
          if (_schemaVersion > 0) ...[
            const SizedBox(width: 16),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
              decoration: BoxDecoration(
                color: _cSecondary.withOpacity(0.15),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: _cSecondary.withOpacity(0.3)),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                   Icon(Icons.schema, size: 14, color: _cSecondary),
                  const SizedBox(width: 4),
                  Text(
                    'v$_schemaVersion',
                    style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: _cSecondary),
                  ),
                ],
              ),
            ),
          ],
          
          if (_realmInfo != null) ...[
            const SizedBox(width: 16),
            Expanded(
              child: Text(
                _realmInfo!['path'] ?? '',
                style: TextStyle(color: _cTextSec, fontSize: 11),
                overflow: TextOverflow.ellipsis,
              ),
            ),
          ] else const Spacer(),
          
          // Global Search
          IconButton(
            icon: Icon(Icons.travel_explore, color: _cTextSec),
            onPressed: () => _showGlobalSearchDialog(),
            tooltip: 'Global Search',
          ),
          const SizedBox(width: 8),

          // Theme Toggle
          // IconButton(
          //   icon: Icon(_isDarkTheme ? Icons.light_mode : Icons.dark_mode, color: _cTextSec),
          //   onPressed: () => setState(() => _isDarkTheme = !_isDarkTheme),
          //   tooltip: 'Toggle Theme',
          // ),
          // const SizedBox(width: 8),

          _buildHeaderButton(
            icon: _liveMode ? Icons.sync : Icons.sync_disabled,
            label: _liveMode ? 'Live' : 'Paused',
            color: _liveMode ? _cSecondary : _cTextSec,
            onTap: _toggleLiveMode,
            tooltip: 'Toggle live refresh (every 2s)',
          ),
          const SizedBox(width: 8),
          _buildHeaderButton(
            icon: Icons.refresh,
            label: 'Refresh',
            color: _cTextSec,
            onTap: () {
              _fetchSchemas();
              if (_selectedSchema != null) _fetchObjects(_selectedSchema!);
            },
            tooltip: 'Refresh data',
          ),
          const SizedBox(width: 8),
          _buildHeaderButton(
            icon: Icons.restart_alt,
            label: 'Restart',
            color: Colors.orange,
            onTap: () => _showConfirmDialog(
              'Restart Realm?',
              'This will close and reopen the Realm connection.',
              _restartRealm,
            ),
            tooltip: 'Restart Realm connection',
          ),
          const SizedBox(width: 8),
          _buildHeaderButton(
            icon: Icons.delete_forever,
            label: 'Flush All',
            color: const Color(0xFFCF6679),
            onTap: () => _showConfirmDialog(
              'Flush All Data?',
              'This will permanently delete ALL data from the Realm. This cannot be undone!',
              () => _deleteAll(),
            ),
            tooltip: 'Delete all data',
          ),
          const SizedBox(width: 8),
          _buildHeaderButton(
            icon: Icons.refresh,
            label: 'refresh app widgets',
            color: const Color(0xFFCF6679),
            onTap: () {
              print('hiii');
            },
            tooltip: 'refresh app widgets',
          ),
          
        ],
      ),
    );
  }

  Widget _buildHeaderButton({
    required IconData icon,
    required String label,
    Color? color,
    required VoidCallback onTap,
    String? tooltip,
  }) {
    color ??= _cTextSec;
    
    final button = InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(6),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
        decoration: BoxDecoration(
          color: color.withOpacity(0.1),
          borderRadius: BorderRadius.circular(6),
          border: Border.all(color: color.withOpacity(0.2)),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, size: 16, color: color),
            const SizedBox(width: 6),
            Text(label, style: TextStyle(fontSize: 12, color: color)),
          ],
        ),
      ),
    );
    
    return tooltip != null ? Tooltip(message: tooltip, child: button) : button;
  }

  Widget _buildSidebar() {
    final query = _schemaSearchController.text.toLowerCase();
    final filteredSchemas = _schemas.where((s) => s.toLowerCase().contains(query)).toList();

    return Container(
      width: 260,
      decoration: BoxDecoration(
        color: const Color(0xFF1A1A24),
        border: Border(right: BorderSide(color: const Color(0xFF2D2D3D))),
      ),
      child: Column(
        children: [
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
             color: const Color(0xFF1E1E2E),
             border: Border(bottom: BorderSide(color: const Color(0xFF2D2D3D))),
            ),
             child: TextField(
               controller: _schemaSearchController,
               style: const TextStyle(color: Colors.white, fontSize: 13),
               decoration: InputDecoration(
                 hintText: 'Filter Collections (${_schemas.length})',
                 hintStyle: const TextStyle(color: Colors.white38),
                 prefixIcon: const Icon(Icons.search, color: Colors.white38, size: 16),
                 filled: true,
                 fillColor: const Color(0xFF2D2D3D),
                 border: OutlineInputBorder(borderRadius: BorderRadius.circular(8), borderSide: BorderSide.none),
                 contentPadding: const EdgeInsets.symmetric(vertical: 0, horizontal: 10),
                 isDense: true,
               ),
               onChanged: (val) => setState(() {}),
             ),
          ),
          
          // NEW: Recent Collections Section
          if (_recentCollections.isNotEmpty) ...[
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              decoration: BoxDecoration(
                color: const Color(0xFF1E1E2E),
                border: Border(bottom: BorderSide(color: const Color(0xFF2D2D3D))),
              ),
              child: Row(
                children: [
                  Icon(Icons.history, size: 14, color: const Color(0xFF03DAC6)),
                  const SizedBox(width: 6),
                  Text('Recent', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: const Color(0xFF03DAC6))),
                ],
              ),
            ),
            ..._recentCollections.map((name) => InkWell(
              onTap: () {
                setState(() {
                  _selectedSchema = name;
                  _offset = 0;
                });
                _fetchObjects(name);
              },
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                decoration: BoxDecoration(
                  color: _selectedSchema == name ? const Color(0xFF6C63FF).withOpacity(0.1) : const Color(0xFF1E1E2E),
                ),
                child: Row(
                  children: [
                    Icon(Icons.access_time, size: 14, color: Colors.white38),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        name,
                        style: TextStyle(
                          fontSize: 12,
                          color: _selectedSchema == name ? Color(0xFF6C63FF) : Colors.white70,
                        ),
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                  ],
                ),
              ),
            )),
            Container(
              height: 1,
              color: const Color(0xFF2D2D3D),
              margin: const EdgeInsets.symmetric(vertical: 4),
            ),
          ],
          
          Expanded(
            child: _isLoading && _schemas.isEmpty
                ? const Center(child: CircularProgressIndicator(strokeWidth: 2))
                : _error != null && _schemas.isEmpty
                    ? _buildSidebarError()
                    : filteredSchemas.isEmpty 
                        ? const Center(child: Text('No matches', style: TextStyle(color: Colors.white38, fontSize: 13)))
                        : ListView.builder(
                            itemCount: filteredSchemas.length,
                            itemBuilder: (context, index) {
                              return _buildSchemaItem(filteredSchemas[index]);
                            },
                          ),
          ),
        ],
      ),
    );
  }

  Widget _buildSidebarError() {
    return Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Icon(Icons.error_outline, color: Color(0xFFCF6679), size: 40),
          const SizedBox(height: 12),
          Text(
            _error!,
            style: const TextStyle(color: Color(0xFFCF6679), fontSize: 12),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 16),
          ElevatedButton.icon(
            onPressed: _fetchSchemas,
            icon: const Icon(Icons.refresh, size: 16),
            label: const Text('Retry'),
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(0xFF6C63FF),
              foregroundColor: Colors.white,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSchemaItem(String name) {
    final isSelected = name == _selectedSchema;
    
    int? objectCount;
    int? propCount;
    
    if (_realmInfo != null && _realmInfo!['schemas'] != null) {
       final schemaInfo = (_realmInfo!['schemas'] as List).cast<Map<String, dynamic>>()
           .cast<Map<String, dynamic>?>()
           .firstWhere((s) => s != null && s['name'] == name, orElse: () => null);
       if (schemaInfo != null) {
          objectCount = schemaInfo['count'] as int?;
          propCount = schemaInfo['propertyCount'] as int?;
       }
    }
    
    // Fallback for property count
    if (propCount == null) {
       final schemaDetail = _schemaDetails.firstWhere(
        (s) => s['name'] == name,
        orElse: () => <String, dynamic>{},
      );
      propCount = (schemaDetail['properties'] as List?)?.length;
    }

    return InkWell(
      onTap: () {
        setState(() {
          _selectedSchema = name;
          _offset = 0;
        });
        _fetchObjects(name);
      },
      child: Container(
        margin: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
        decoration: BoxDecoration(
          color: isSelected ? const Color(0xFF6C63FF).withOpacity(0.15) : Colors.transparent,
          borderRadius: BorderRadius.circular(8),
          border: isSelected 
              ? Border.all(color: const Color(0xFF6C63FF).withOpacity(0.3))
              : null,
        ),
        child: Row(
          children: [
            Icon(
              Icons.table_view,
              size: 18,
              color: isSelected ? const Color(0xFF6C63FF) : Colors.white38,
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    name,
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: isSelected ? FontWeight.w600 : FontWeight.normal,
                      color: isSelected ? Colors.white : Colors.white70,
                    ),
                  ),
                  Text(
                    [if (objectCount != null) '$objectCount rows', if (propCount != null) '$propCount props'].join(' • '),
                    style: const TextStyle(fontSize: 10, color: Colors.white38),
                  ),
                ],
              ),
            ),
            if (isSelected)
              const Icon(Icons.chevron_right, size: 18, color: Color(0xFF6C63FF)),
          ],
        ),
      ),
    );
  }

  Widget _buildMainContent() {
    if (_selectedSchema == null) {
      return _buildEmptyState();
    }

    final tableContent = Column(
      children: [
        _buildTableHeader(),
        _buildToolbar(),
        Expanded(child: _buildDataTable()),
        _buildPagination(),
      ],
    );
    
    // Wrap in Stack for column selector overlay
    final contentWithOverlay = Stack(
      children: [
        // Main table on the left/full width
        Row(
          children: [
            Expanded(child: tableContent),
            // NEW: Details sidebar on the right
            if (_showDetailsSidebar) _buildDetailsSidebar(),
          ],
        ),
        // NEW: Column selector overlay
        if (_showColumnSelector) _buildColumnSelector(),
      ],
    );
    
    return contentWithOverlay;
  }
  
  Widget _buildToolbar() {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      decoration: const BoxDecoration(
        color: Color(0xFF1E1E2E), // Darker toolbar background
        border: Border(bottom: BorderSide(color: Color(0xFF2D2D3D))),
      ),
      child: Row(
        children: [
          // Toggle Mode Button
          IconButton(
            icon: Icon(_isCustomQueryMode ? Icons.data_object : Icons.search, size: 20, color: const Color(0xFF03DAC6)),
            tooltip: _isCustomQueryMode ? 'Switch to Simple Search' : 'Switch to Custom Query (RQL)',
            onPressed: () {
              setState(() {
                _isCustomQueryMode = !_isCustomQueryMode;
                // Clear the other controller to avoid confusion/stale state? 
                // Optional, but safer to keep both active if user switches back and forth.
              });
            },
          ),
          const SizedBox(width: 4),
          IconButton(
            icon: const Icon(Icons.tune, size: 20, color: Color(0xFF03DAC6)),
            tooltip: 'Filter Builder',
            onPressed: () {
               setState(() => _isCustomQueryMode = true);
               _showFilterBuilderDialog();
            },
          ),
          const SizedBox(width: 8),

          // Input Field (Search or Query)
          Expanded(
            child: SizedBox(
              height: 36,
              child: TextField(
                controller: _isCustomQueryMode ? _customQueryController : _searchController,
                style: const TextStyle(fontSize: 13, fontFamily: 'monospace'),
                decoration: InputDecoration(
                  hintText: _isCustomQueryMode ? 'Realm Query (e.g. name CONTAINS "John" AND age > 20)' : 'Search...',
                  hintStyle: const TextStyle(color: Colors.white30, fontSize: 13, fontFamily: 'Roboto'),
                  prefixIcon: Icon(_isCustomQueryMode ? Icons.filter_alt : Icons.search, size: 16, color: Colors.white38),
                  suffixIcon: (_isCustomQueryMode ? _customQueryController : _searchController).text.isNotEmpty 
                    ? IconButton(
                        icon: const Icon(Icons.clear, size: 16, color: Colors.white38),
                        onPressed: () {
                          if (_isCustomQueryMode) {
                            _customQueryController.clear();
                          } else {
                            _searchController.clear();
                          }
                          _fetchObjects(_selectedSchema!);
                        },
                        padding: EdgeInsets.zero,
                        constraints: const BoxConstraints(),
                      )
                    : null,
                  contentPadding: const EdgeInsets.symmetric(vertical: 0, horizontal: 8),
                  filled: true,
                  fillColor: const Color(0xFF2D2D3D),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(4),
                    borderSide: BorderSide.none,
                  ),
                ),
                onChanged: (value) {
                  _fetchObjects(value);
                },
                onSubmitted: (_) => _fetchObjects(_selectedSchema!),
              ),
            ),
          ),
          const SizedBox(width: 8),
          
          // Property Filter Dropdown (Only in Simple Search Mode)
          if (!_isCustomQueryMode)
          Container(
            height: 36,
            padding: const EdgeInsets.symmetric(horizontal: 12),
            decoration: BoxDecoration(
              color: const Color(0xFF2D2D3D),
              borderRadius: BorderRadius.circular(4),
            ),
            child: DropdownButtonHideUnderline(
              child: DropdownButton<String?>(
                value: _searchProperty,
                hint: const Text('All Fields', style: TextStyle(color: Colors.white54, fontSize: 12)),
                dropdownColor: const Color(0xFF2D2D3D),
                icon: const Icon(Icons.keyboard_arrow_down, size: 16, color: Colors.white54),
                isDense: true,
                items: [
                  const DropdownMenuItem<String?>(
                    value: null,
                    child: Text('All Fields', style: TextStyle(color: Colors.white, fontSize: 12)),
                  ),
                  ..._properties.map((p) => DropdownMenuItem<String?>(
                    value: p,
                    child: Text(p, style: TextStyle(color: Colors.white, fontSize: 12)),
                  )),
                ],
                onChanged: (value) {
                  setState(() => _searchProperty = value);
                  if (_searchController.text.isNotEmpty) {
                    _fetchObjects(_selectedSchema!);
                  }
                },
              ),
            ),
          ),
          
          if (!_isCustomQueryMode)
          const VerticalDivider(width: 24, color: Color(0xFF2D2D3D)),
          
          // Import Button
          OutlinedButton.icon(
            onPressed: () => _showImportDialog(_selectedSchema!),
            icon: const Icon(Icons.upload_file, size: 14),
            label: const Text('Import JSON', style: TextStyle(fontSize: 12)),
            style: OutlinedButton.styleFrom(
              foregroundColor: const Color(0xFF6C63FF),
              side: const BorderSide(color: Color(0xFF6C63FF), width: 1),
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 0),
              fixedSize: const Size.fromHeight(36),
            ),
          ),
          const SizedBox(width: 8),

          // Export Button
          OutlinedButton.icon(
            onPressed: _exportData,
            icon: const Icon(Icons.download, size: 14),
            label: const Text('Export JSON', style: TextStyle(fontSize: 12)),
            style: OutlinedButton.styleFrom(
              foregroundColor: const Color(0xFF03DAC6),
              side: const BorderSide(color: Color(0xFF03DAC6), width: 1),
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 0),
              fixedSize: const Size.fromHeight(36),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildEmptyState() {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Container(
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: const Color(0xFF2D2D3D),
              borderRadius: BorderRadius.circular(16),
            ),
            child: const Icon(Icons.touch_app, size: 48, color: Colors.white24),
          ),
          const SizedBox(height: 20),
          const Text(
            'Select a Collection',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.white),
          ),
          const SizedBox(height: 8),
          const Text(
            'Choose a schema from the sidebar to inspect its data',
            style: TextStyle(color: Colors.white38),
          ),
        ],
      ),
    );
  }

  Widget _buildTableHeader() {
    // NEW: Batch Action Toolbar
    if (_selectedIndices.isNotEmpty) {
      return Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        decoration: BoxDecoration(
          color: const Color(0xFF1E1E2E),
          border: Border(bottom: BorderSide(color: const Color(0xFF2D2D3D))),
        ),
        child: Row(
          children: [
            Checkbox(
              value: _isAllSelected,
              onChanged: (_) => _toggleSelectAll(),
              fillColor: MaterialStateProperty.all(const Color(0xFF6C63FF)),
            ),
            const SizedBox(width: 8),
            Text(
              '${_selectedIndices.length} selected',
              style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
            ),
            const Spacer(),
            ElevatedButton.icon(
              icon: const Icon(Icons.delete, size: 16),
              label: const Text('Delete Selected'),
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.red,
                foregroundColor: Colors.white,
              ),
              onPressed: _deleteSelectedObjects,
            ),
            const SizedBox(width: 12),
            IconButton(
              icon: const Icon(Icons.close, color: Colors.white70),
              onPressed: () => setState(() {
                _selectedIndices.clear();
                _isAllSelected = false;
              }),
              tooltip: 'Cancel selection',
            ),
          ],
        ),
      );
    }
  
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      decoration: BoxDecoration(
        color: const Color(0xFF1E1E2E),
        border: Border(bottom: BorderSide(color: const Color(0xFF2D2D3D))),
      ),
      child: Row(
        children: [
          // Collection name and count
          const Icon(Icons.table_rows, size: 18, color: Colors.white70),
          const SizedBox(width: 8),
          Text(
            _selectedSchema!,
            style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold, color: Colors.white),
          ),
          const SizedBox(width: 12),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
            decoration: BoxDecoration(
              color: const Color(0xFF6C63FF).withOpacity(0.15),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Text(
              '$_totalCount objects',
              style: const TextStyle(fontSize: 11, color: Color(0xFF6C63FF)),
            ),
          ),
          
          // NEW: Live Update Indicator
          if (_liveMode) ...[
             const SizedBox(width: 12),
             Container(
               padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
               decoration: BoxDecoration(
                 color: Colors.green.withOpacity(0.1),
                 border: Border.all(color: Colors.green.withOpacity(0.3)),
                 borderRadius: BorderRadius.circular(10),
               ),
               child: Row(
                 mainAxisSize: MainAxisSize.min,
                 children: [
                   const SizedBox(width: 6, height: 6, child: CircularProgressIndicator(strokeWidth: 1.5, color: Colors.green)),
                   const SizedBox(width: 6),
                   Text(
                     'LIVE ${_lastUpdated != null ? "(${_lastUpdated!.hour}:${_lastUpdated!.minute}:${_lastUpdated!.second})" : ""}',
                     style: const TextStyle(fontSize: 10, color: Colors.green),
                   ),
                 ],
               ),
             ),
          ],
          
          const Spacer(),
          
          // NEW: Column Selector Button
          _buildHeaderButton(
            icon: Icons.view_column,
            label: 'Columns',
            color: const Color(0xFF03DAC6),
            onTap: () => setState(() => _showColumnSelector = !_showColumnSelector),
            tooltip: 'Show/Hide columns',
          ),
          const SizedBox(width: 8),
          
          // NEW: Details Panel Toggle
          _buildHeaderButton(
            icon: _showDetailsSidebar ? Icons.close_fullscreen : Icons.info_outline,
            label: _showDetailsSidebar ? 'Hide Details' : 'Details',
            color: const Color(0xFF6C63FF),
            onTap: () => setState(() {
              _showDetailsSidebar = !_showDetailsSidebar;
              if (!_showDetailsSidebar) _selectedObjectDetails = null;
            }),
            tooltip: _showDetailsSidebar ? 'Hide object details panel' : 'Show object details panel',
          ),
          const SizedBox(width: 8),
          
          // Add Object Button
          _buildHeaderButton(
            icon: Icons.add,
            label: 'Add Object',
            color: const Color(0xFF03DAC6),
            onTap: () => _showAddObjectDialog(),
          ),
          const SizedBox(width: 8),
          // Flush Collection Button
          _buildHeaderButton(
            icon: Icons.delete_sweep,
            label: 'Flush',
            color: Colors.orange,
            onTap: () => _showConfirmDialog(
              'Flush $_selectedSchema?',
              'This will delete all objects in this collection.',
              () => _deleteAll(className: _selectedSchema),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildDataTable() {
    if (_isLoadingObjects && _objects.isEmpty) {
      return const Center(child: CircularProgressIndicator(strokeWidth: 2));
    }

    if (_objects.isEmpty && _properties.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.inbox, size: 48, color: Colors.white24),
            const SizedBox(height: 16),
            Text(
              'No objects in $_selectedSchema',
              style: const TextStyle(color: Colors.white70),
            ),
            const SizedBox(height: 16),
            ElevatedButton.icon(
              onPressed: () => _showAddObjectDialog(),
              icon: const Icon(Icons.add),
              label: const Text('Add First Object'),
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF6C63FF),
              ),
            ),
          ],
        ),
      );
    }

    // Find primary key
    final pkProp = _propertyInfo.firstWhere(
      (p) => p['primaryKey'] == true,
      orElse: () => <String, dynamic>{},
    );
    final pkName = pkProp['name'] as String? ?? '';

    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      child: SingleChildScrollView(
        child: DataTable(
          headingRowColor: MaterialStateProperty.all(const Color(0xFF2D2D3D)),
          dataRowMinHeight: 48,
          dataRowMaxHeight: 48,
          columnSpacing: 24,
          columns: [
            // Checkbox Column
            DataColumn(
              label: Checkbox(
                value: _isAllSelected,
                onChanged: (_) => _toggleSelectAll(),
                fillColor: MaterialStateProperty.all(const Color(0xFF6C63FF)),
              ),
            ),
            
            // Actions Column
            const DataColumn(
              label: Text('Actions', style: TextStyle(fontWeight: FontWeight.bold, color: Colors.white70)),
            ),
            
            // Index column when no primary key
            if (!_hasPrimaryKey)
              const DataColumn(label: Text('#', style: TextStyle(fontWeight: FontWeight.bold))),
            
            // Data Columns
            ..._visibleColumns.map((p) {
              final info = _propertyInfo.firstWhere((prop) => prop['name'] == p, orElse: () => {});
              final isPk = info['primaryKey'] == true;
              final isSorted = _sortProperty == p;

              return DataColumn(
                label: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    if (isPk) const Icon(Icons.key, size: 14, color: Color(0xFFFFD700)),
                    if (isPk) const SizedBox(width: 4),
                    Text(
                      p, 
                      style: TextStyle(
                        fontWeight: FontWeight.bold, 
                        color: isSorted ? const Color(0xFF03DAC6) : Colors.white70
                      ),
                    ),
                    if (isSorted) ...[
                      const SizedBox(width: 4),
                      Icon(
                        _sortAscending ? Icons.arrow_upward : Icons.arrow_downward,
                        size: 14,
                        color: const Color(0xFF03DAC6),
                      ),
                    ],
                    const SizedBox(width: 4),
                    Text(
                      '(${_getShortType(info['type'] ?? 'unknown')})',
                      style: const TextStyle(fontSize: 10, color: Colors.white38),
                    ),
                  ],
                ),
                onSort: (_, __) => _onSort(p),
              );
            }),
          ],
          rows: List<DataRow>.generate(_objects.length, (index) {
            final obj = _objects[index];
            final objIndex = obj['_index'] as int? ?? index;
            final pkName = _propertyInfo.firstWhere((p) => p['primaryKey'] == true, orElse: () => {})['name'] as String?;
            final pkValue = pkName != null ? obj[pkName]?.toString() : null;
             
            // NEW: Evaluate row highlighting rules
            final highlightColor = _rowHighlighter.getHighlightColor(obj);
            final isSelected = _selectedIndices.contains(index);
            
            return DataRow(
              selected: isSelected,
              color: highlightColor != null && !isSelected
                  ? MaterialStateProperty.all(highlightColor)
                  : null,
              // NEW: Row click toggles selection now
              onSelectChanged: (_) => _toggleRowSelection(index),
              cells: [
                // NEW: Checkbox Cell
                DataCell(
                  Checkbox(
                     value: isSelected,
                     onChanged: (_) => _toggleRowSelection(index),
                     fillColor: MaterialStateProperty.all(const Color(0xFF6C63FF)),
                  ),
                ),
                
                // Actions cell
                DataCell(
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      // Show details icon (since row click captures selection)
                      IconButton(
                        icon: const Icon(Icons.info_outline, size: 16, color: Color(0xFF03DAC6)),
                        onPressed: () => setState(() {
                          _selectedObjectDetails = Map<String, dynamic>.from(obj);
                          _showDetailsSidebar = true;
                        }),
                        tooltip: 'Show Details (Ctrl+I)',
                        padding: EdgeInsets.zero,
                        constraints: const BoxConstraints(minWidth: 32, minHeight: 32),
                      ),
                      // Edit button
                      IconButton(
                        icon: const Icon(Icons.edit, size: 16, color: Color(0xFF6C63FF)),
                        onPressed: () {
                           final pkValue = pkName != null ? obj[pkName]?.toString() : null;
                           _showEditRowDialog(obj, pkValue, objectIndex: objIndex);
                        },
                        tooltip: 'Edit (Ctrl+E)',
                        padding: EdgeInsets.zero,
                        constraints: const BoxConstraints(minWidth: 32, minHeight: 32),
                      ),
                      // Delete button
                      IconButton(
                        icon: const Icon(Icons.delete, size: 16, color: Color(0xFFCF6679)),
                        onPressed: () {
                          final pkValue = pkName != null ? obj[pkName]?.toString() : null;
                          final displayId = pkValue ?? '#$objIndex';
                          _showConfirmDialog(
                            'Delete Object?',
                            'Delete object $displayId?',
                            () => _deleteObject(_selectedSchema!, pkValue, objectIndex: objIndex),
                          );
                        },
                        tooltip: 'Delete (Ctrl+D)',
                        padding: EdgeInsets.zero,
                        constraints: const BoxConstraints(minWidth: 32, minHeight: 32),
                      ),
                    ],
                  ),
                ),
                // Index column when no primary key
                if (!_hasPrimaryKey)
                  DataCell(Text('#$objIndex', style: const TextStyle(color: Colors.white38))),
                
                // Data Cells
                ..._visibleColumns.map((prop) {
                  final value = obj[prop];
                  final info = _propertyInfo.firstWhere((p) => p['name'] == prop, orElse: () => {});
                  final isPk = info['primaryKey'] == true;
                  final isEditable = !isPk && _isEditableType(info['type']?.toString());
                  final isLink = info['collectionType'] != 'RealmCollectionType.list' 
                      && (info['type']?.toString().contains('object') ?? false);
                  
                  return DataCell(
                    InkWell(
                      onTap: () {
                        if (isEditable) {
                          _startEditing(obj, prop, pkValue, info, objectIndex: objIndex);
                        } else if (isLink && value != null) {
                          _handleLinkTap(_selectedSchema!, objIndex, prop);
                        }
                      },
                      child: Container(
                        padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 4),
                        decoration: isEditable ? BoxDecoration(
                          border: Border.all(color: Colors.white10),
                          borderRadius: BorderRadius.circular(4),
                        ) : null,
                        child: _buildCellContent(value, prop, info, isEditable || (isLink && value != null)),
                      ),
                    ),
                  );
                }),
              ],
            );
          }).toList(),
        ),
      ),
    );
  }

  Widget _buildCellContent(dynamic value, String prop, Map<String, dynamic> info, bool isEditable) {
    String displayValue;
    Color textColor = Colors.white;
    
    if (value == null) {
      displayValue = 'null';
      textColor = Colors.white38;
    } else if (value is Map) {
      if (value['_type'] == 'RealmObject') {
        displayValue = '🔗 Object';
        textColor = const Color(0xFF6C63FF);
      } else if (value['_type'] == 'RealmList') {
        displayValue = '📋 List[${value['_count']}]';
        textColor = const Color(0xFF03DAC6);
      } else if (value['_type'] == 'PrimitiveList') {
        // Display primitive list with values
        final count = value['_count'] ?? 0;
        final values = value['_values'] as List?;
        if (values != null && values.isNotEmpty) {
          final preview = values.take(3).join(', ');
          displayValue = '📝 [$preview${values.length > 3 ? '...' : ''}] ($count)';
        } else {
          displayValue = '📝 [] (0)';
        }
        textColor = const Color(0xFF03DAC6);
      } else if (value['_error'] != null) {
        displayValue = '❌ Error';
        textColor = const Color(0xFFCF6679);
      } else {
        displayValue = value.toString();
      }
    } else {
      displayValue = value.toString();
      // Truncate long values
      if (displayValue.length > 50) {
        displayValue = '${displayValue.substring(0, 50)}...';
      }
    }

    // NEW: Get active search term for highlighting
    final searchTerm = !_isCustomQueryMode ? _searchController.text : '';
    
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        // NEW: Apply search highlighting if search is active
        searchTerm.isNotEmpty
            ? _highlightSearchText(
                displayValue,
                searchTerm,
                style: TextStyle(
                  color: textColor,
                  fontStyle: value == null ? FontStyle.italic : null,
                ),
              )
            : Text(
                displayValue,
                style: TextStyle(
                  color: textColor,
                  fontStyle: value == null ? FontStyle.italic : null,
                ),
              ),
        if (isEditable) ...[
          const SizedBox(width: 4),
          const Icon(Icons.edit, size: 12, color: Colors.white24),
        ],
      ],
    );
  }

  void _startEditing(Map<String, dynamic> obj, String prop, String? pkValue, Map<String, dynamic> info, {int? objectIndex}) {
    final currentValue = obj[prop];
    _editController.text = currentValue?.toString() ?? '';
    
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: const Color(0xFF1E1E2E),
        title: Text('Edit $prop'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Type: ${_getShortType(info['type'] ?? 'unknown')}',
              style: const TextStyle(color: Colors.white54, fontSize: 12),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _editController,
              autofocus: true,
              decoration: InputDecoration(
                labelText: 'Value',
                border: const OutlineInputBorder(),
                filled: true,
                fillColor: const Color(0xFF2D2D3D),
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              _updateProperty(
                _selectedSchema!,
                pkValue,
                prop,
                _editController.text,
                _getValueType(info['type']),
                objectIndex: objectIndex,
              );
            },
            style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFF6C63FF)),
            child: const Text('Save'),
          ),
        ],
      ),
    );
  }

  void _showEditRowDialog(Map<String, dynamic> obj, String? pkValue, {int? objectIndex}) {
    // Create controllers for each editable property
    final editControllers = <String, TextEditingController>{};
    
    for (final prop in _propertyInfo) {
      final name = prop['name'] as String;
      final isPk = prop['primaryKey'] == true;
      final isEditable = !isPk && _isEditableType(prop['type']?.toString());
      
      if (isEditable) {
        final currentValue = obj[name];
        editControllers[name] = TextEditingController(
          text: currentValue?.toString() ?? '',
        );
      }
    }
    
    final displayId = pkValue ?? '#$objectIndex';

    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: const Color(0xFF1E1E2E),
        title: Row(
          children: [
            const Icon(Icons.edit, color: Color(0xFF6C63FF)),
            const SizedBox(width: 8),
            Text('Edit Object ($displayId)'),
          ],
        ),
        content: SizedBox(
          width: 450,
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: _propertyInfo.map((prop) {
                final name = prop['name'] as String;
                final type = prop['type']?.toString() ?? 'unknown';
                final isPk = prop['primaryKey'] == true;
                final isEditable = !isPk && _isEditableType(type);
                final currentValue = obj[name];
                
                if (isPk) {
                  // Show primary key as read-only
                  return Padding(
                    padding: const EdgeInsets.only(bottom: 12),
                    child: Row(
                      children: [
                        const Icon(Icons.key, size: 16, color: Color(0xFFFFD700)),
                        const SizedBox(width: 8),
                        Text('$name: ', style: const TextStyle(fontWeight: FontWeight.bold)),
                        Text(currentValue?.toString() ?? 'null', style: const TextStyle(color: Colors.white70)),
                        const Spacer(),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                          decoration: BoxDecoration(
                            color: Colors.white10,
                            borderRadius: BorderRadius.circular(4),
                          ),
                          child: const Text('Primary Key', style: TextStyle(fontSize: 10, color: Colors.white54)),
                        ),
                      ],
                    ),
                  );
                }
                
                if (!isEditable) {
                  // Show non-editable fields as read-only
                  return Padding(
                    padding: const EdgeInsets.only(bottom: 12),
                    child: Row(
                      children: [
                        Text('$name: ', style: const TextStyle(fontWeight: FontWeight.bold)),
                        Expanded(
                          child: Text(
                            currentValue?.toString() ?? 'null',
                            style: const TextStyle(color: Colors.white54),
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                          decoration: BoxDecoration(
                            color: Colors.white10,
                            borderRadius: BorderRadius.circular(4),
                          ),
                          child: Text(_getShortType(type), style: const TextStyle(fontSize: 10, color: Colors.white54)),
                        ),
                      ],
                    ),
                  );
                }
                
                // Editable field
                return Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: TextField(
                    controller: editControllers[name],
                    decoration: InputDecoration(
                      labelText: name,
                      helperText: _getShortType(type),
                      border: const OutlineInputBorder(),
                      filled: true,
                      fillColor: const Color(0xFF2D2D3D),
                      suffixIcon: const Icon(Icons.edit, size: 16, color: Colors.white24),
                    ),
                  ),
                );
              }).toList(),
            ),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () {
              // Dispose controllers
              for (final c in editControllers.values) {
                c.dispose();
              }
              Navigator.pop(context);
            },
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () async {
              Navigator.pop(context);
              
              // Save all changed values
              for (final entry in editControllers.entries) {
                final propName = entry.key;
                final newValue = entry.value.text;
                final prop = _propertyInfo.firstWhere((p) => p['name'] == propName);
                
                await _updateProperty(
                  _selectedSchema!,
                  pkValue,
                  propName,
                  newValue,
                  _getValueType(prop['type']?.toString()),
                  objectIndex: objectIndex,
                );
              }
              
              // Dispose controllers
              for (final c in editControllers.values) {
                c.dispose();
              }
              
              // Refresh data
              _fetchObjects(_selectedSchema!, silent: true);
            },
            style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFF6C63FF)),
            child: const Text('Save All'),
          ),
        ],
      ),
    );
  }

  void _showAddObjectDialog() {
    // Initialize controllers for each property
    _addControllers.clear();
    for (final prop in _propertyInfo) {
      _addControllers[prop['name']] = TextEditingController();
    }

    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: const Color(0xFF1E1E2E),
        title: Text('Add $_selectedSchema'),
        content: SizedBox(
          width: 400,
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: _propertyInfo.map((prop) {
                final name = prop['name'] as String;
                final type = prop['type'] ?? 'unknown';
                final isPk = prop['primaryKey'] == true;
                final optional = prop['optional'] == true;
                
                return Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: TextField(
                    controller: _addControllers[name],
                    decoration: InputDecoration(
                      labelText: '$name${optional ? ' (optional)' : '*'}',
                      helperText: _getShortType(type),
                      border: const OutlineInputBorder(),
                      filled: true,
                      fillColor: const Color(0xFF2D2D3D),
                      prefixIcon: isPk ? const Icon(Icons.key, size: 18) : null,
                    ),
                  ),
                );
              }).toList(),
            ),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              final data = <String, dynamic>{};
              for (final prop in _propertyInfo) {
                final name = prop['name'] as String;
                final value = _addControllers[name]?.text;
                if (value != null && value.isNotEmpty) {
                  data[name] = _convertForAdd(value, prop['type']);
                }
              }
              Navigator.pop(context);
              _addObject(_selectedSchema!, data);
            },
            style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFF03DAC6)),
            child: const Text('Add'),
          ),
        ],
      ),
    );
  }

  dynamic _convertForAdd(String value, String? type) {
    if (type == null) return value;
    if (type.contains('int')) return int.tryParse(value) ?? value;
    if (type.contains('double')) return double.tryParse(value) ?? value;
    if (type.contains('bool')) return value.toLowerCase() == 'true';
    return value;
  }

  Widget _buildPagination() {
    if (_totalCount <= _limit) return const SizedBox.shrink();
    
    final totalPages = (_totalCount / _limit).ceil();
    final currentPage = (_offset / _limit).floor() + 1;
    
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: const Color(0xFF1E1E2E),
        border: Border(top: BorderSide(color: const Color(0xFF2D2D3D))),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          IconButton(
            icon: const Icon(Icons.first_page),
            onPressed: _offset > 0 ? () => _goToPage(0) : null,
          ),
          IconButton(
            icon: const Icon(Icons.chevron_left),
            onPressed: _offset > 0 ? () => _goToPage(_offset - _limit) : null,
          ),
          const SizedBox(width: 16),
          Text('Page $currentPage of $totalPages'),
          const SizedBox(width: 16),
          IconButton(
            icon: const Icon(Icons.chevron_right),
            onPressed: _offset + _limit < _totalCount ? () => _goToPage(_offset + _limit) : null,
          ),
          IconButton(
            icon: const Icon(Icons.last_page),
            onPressed: _offset + _limit < _totalCount ? () => _goToPage((totalPages - 1) * _limit) : null,
          ),
        ],
      ),
    );
  }

  void _goToPage(int newOffset) {
    setState(() => _offset = newOffset);
    _fetchObjects(_selectedSchema!);
  }

  void _showConfirmDialog(String title, String message, VoidCallback onConfirm) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: const Color(0xFF1E1E2E),
        title: Text(title),
        content: Text(message),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              onConfirm();
            },
            style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFFCF6679)),
            child: const Text('Confirm'),
          ),
        ],
      ),
    );
  }

  bool _isEditableType(String? type) {
    if (type == null) return false;
    final t = type.toLowerCase();
    // Handle RealmPropertyType.string, RealmPropertyType.int, etc.
    return t.contains('string') || 
           t.contains('int') || 
           t.contains('double') || 
           t.contains('bool') ||
           t.contains('float');
  }

  String _getShortType(String type) {
    return type.replaceAll('RealmPropertyType.', '').replaceAll('RealmCollectionType.', '');
  }

  String _getValueType(String? type) {
    if (type == null) return 'string';
    if (type.contains('int')) return 'int';
    if (type.contains('double')) return 'double';
    if (type.contains('bool')) return 'bool';
    if (type.contains('timestamp') || type.contains('date')) return 'datetime';
    return 'string';
  }

  // NEW: Keyboard event handler
  // NEW: Keyboard event handler (improved to not interfere with text input)
  KeyEventResult _handleKeyEvent(FocusNode node, KeyEvent event) {
    if (event is! KeyDownEvent) return KeyEventResult.ignored;
    
    final key = event.logicalKey;
    final isCtrlOrCmd = event.logicalKey == LogicalKeyboardKey.control || 
                        event.logicalKey == LogicalKeyboardKey.meta ||
                        HardwareKeyboard.instance.isControlPressed ||
                        HardwareKeyboard.instance.isMetaPressed;
    
    // Check if user is typing in a text field - if so, ignore most shortcuts
    final focusedWidget = FocusManager.instance.primaryFocus;
    final widget = focusedWidget?.context?.widget;
    final isTyping = widget is EditableText || (widget != null && widget.runtimeType.toString().contains('TextField'));
    
    // Always allow Escape (even when typing)
    if (key == LogicalKeyboardKey.escape) {
      setState(() {
        _showKeyboardHelp = false;
        _showColumnSelector = false;
        _selectedRowIndex = -1;
      });
      return KeyEventResult.handled;
    }
    
    // Show help on Shift+? (Shift is required now to avoid conflicts)
    if (event.character == '?' && HardwareKeyboard.instance.isShiftPressed) {
      setState(() => _showKeyboardHelp = !_showKeyboardHelp);
      return KeyEventResult.handled;
    }
    
    // Don't capture other keys when user is typing
    if (isTyping) return KeyEventResult.ignored;
    
    // Only handle other keys if we have data
    if (_objects.isEmpty || _selectedSchema == null) return KeyEventResult.ignored;
    
    // NEW SHORTCUTS: Use Ctrl/Cmd + Key for safety
    
    // Ctrl/Cmd+J or Ctrl/Cmd+Down: Next row
    if (isCtrlOrCmd && (event.character == 'j' || key == LogicalKeyboardKey.arrowDown)) {
      setState(() {
        _selectedRowIndex = (_selectedRowIndex + 1).clamp(0, _objects.length - 1);
      });
      return KeyEventResult.handled;
    }
    
    // Ctrl/Cmd+K or Ctrl/Cmd+Up: Previous row  
    if (isCtrlOrCmd && (event.character == 'k' || key == LogicalKeyboardKey.arrowUp)) {
      setState(() {
        _selectedRowIndex = (_selectedRowIndex - 1).clamp(0, _objects.length - 1);
      });
      return KeyEventResult.handled;
    }
    
    // Ctrl/Cmd+G: Go to first row
    if (isCtrlOrCmd && event.character == 'g') {
      setState(() => _selectedRowIndex = 0);
      return KeyEventResult.handled;
    }
    
    // Ctrl/Cmd+Shift+G: Go to last row
    if (isCtrlOrCmd && event.character == 'G' && HardwareKeyboard.instance.isShiftPressed) {
      setState(() => _selectedRowIndex = _objects.length - 1);
      return KeyEventResult.handled;
    }
    
    // Focus search: /
    if (event.character == '/') {
      // Can't directly focus a text field from here, but we can indicate it
      return KeyEventResult.handled;
    }
    
    // Actions on selected row (require Ctrl/Cmd)
    if (_selectedRowIndex >= 0 && _selectedRowIndex < _objects.length && isCtrlOrCmd) {
      final obj = _objects[_selectedRowIndex];
      final objIndex = obj['_index'] as int? ?? _selectedRowIndex;
      final pkName = _propertyInfo.firstWhere((p) => p['primaryKey'] == true, orElse: () => {})['name'] as String?;
      final pkValue = pkName != null ? obj[pkName]?.toString() : null;
      
      // Ctrl/Cmd+I: Show details
      if (event.character == 'i') {
        setState(() {
          _selectedObjectDetails = Map<String, dynamic>.from(obj);
          _showDetailsSidebar = true;
        });
        return KeyEventResult.handled;
      }
      
      // Ctrl/Cmd+E: Edit
      if (event.character == 'e') {
        _showEditRowDialog(obj, pkValue, objectIndex: objIndex);
        return KeyEventResult.handled;
      }
      
      // Ctrl/Cmd+D: Delete (with confirmation)
      if (event.character == 'd') {
        final displayId = pkValue ?? '#$objIndex';
        _showConfirmDialog(
          'Delete Object?',
          'Delete object $displayId?',
          () => _deleteObject(_selectedSchema!, pkValue, objectIndex: objIndex),
        );
        return KeyEventResult.handled;
      }
    }
    
    return KeyEventResult.ignored;
  }

  // NEW: Keyboard shortcuts help overlay
  Widget _buildKeyboardHelpOverlay() {
    return GestureDetector(
      onTap: () => setState(() => _showKeyboardHelp = false),
      child: Container(
        color: Colors.black54,
        child: Center(
          child: Material(
            color: const Color(0xFF1E1E2E),
            borderRadius: BorderRadius.circular(12),
            elevation: 8,
            child: Container(
              constraints: BoxConstraints(maxWidth: 500, maxHeight: 600),
              padding: const EdgeInsets.all(24),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text('Keyboard Shortcuts', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: Colors.white)),
                      IconButton(
                        icon: Icon(Icons.close, color: Colors.white54),
                        onPressed: () => setState(() => _showKeyboardHelp = false),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  Expanded(
                    child: SingleChildScrollView(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          _buildShortcutSection('Navigation', [
                            _buildShortcut('Ctrl/Cmd + J or ↓', 'Select next row'),
                            _buildShortcut('Ctrl/Cmd + K or ↑', 'Select previous row'),
                            _buildShortcut('Ctrl/Cmd + G', 'Go to first row'),
                            _buildShortcut('Ctrl/Cmd + Shift + G', 'Go to last row'),
                          ]),
                          _buildShortcutSection('Actions', [
                            _buildShortcut('Ctrl/Cmd + I', 'Show details of selected row'),
                            _buildShortcut('Ctrl/Cmd + E', 'Edit selected row'),
                            _buildShortcut('Ctrl/Cmd + D', 'Delete selected row'),
                            _buildShortcut('/', 'Focus search box'),
                          ]),
                          _buildShortcutSection('General', [
                            _buildShortcut('Esc', 'Close overlays / Clear selection'),
                            _buildShortcut('Shift + ?', 'Toggle this help dialog'),
                          ]),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildShortcutSection(String title, List<Widget> shortcuts) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(title, style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: const Color(0xFF03DAC6))),
        const SizedBox(height: 8),
        ...shortcuts,
        const SizedBox(height: 16),
      ],
    );
  }

  Widget _buildShortcut(String keys, String description) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
            decoration: BoxDecoration(
              color: const Color(0xFF2D2D3D),
              borderRadius: BorderRadius.circular(4),
              border: Border.all(color: const Color(0xFF6C63FF)),
            ),
            child: Text(keys, style: TextStyle(fontSize: 12, color: const Color(0xFF6C63FF), fontWeight: FontWeight.bold)),
          ),
          const SizedBox(width: 12),
          Expanded(child: Text(description, style: TextStyle(fontSize: 12, color: Colors.white70))),
        ],
      ),
    );
  }

  // NEW: Helper method to highlight search terms
  Widget _highlightSearchText(String text, String searchTerm, {TextStyle? style}) {
    if (searchTerm.isEmpty || !text.toLowerCase().contains(searchTerm.toLowerCase())) {
      return Text(text, style: style);
    }
    
    final List<TextSpan> spans = [];
    final lowerText = text.toLowerCase();
    final lowerSearch = searchTerm.toLowerCase();
    
    int currentIndex = 0;
    while (true) {
      final index = lowerText.indexOf(lowerSearch, currentIndex);
      if (index == -1) {
        // Add remaining text
        if (currentIndex < text.length) {
          spans.add(TextSpan(text: text.substring(currentIndex), style: style));
        }
        break;
      }
      
      // Add text before match
      if (index > currentIndex) {
        spans.add(TextSpan(text: text.substring(currentIndex, index), style: style));
      }
      
      // Add highlighted match
      spans.add(TextSpan(
        text: text.substring(index, index + searchTerm.length),
        style: (style ?? const TextStyle()).copyWith(
          backgroundColor: const Color(0xFFFFEB3B),
          color: Colors.black,
          fontWeight: FontWeight.bold,
        ),
      ));
      
      currentIndex = index + searchTerm.length;
    }
    
    return RichText(text: TextSpan(children: spans));
  }

  // NEW: Column Selector Overlay Widget
  Widget _buildColumnSelector() {
    return Positioned(
      top: 60,
      right: 16,
      child: Material(
        elevation: 8,
        borderRadius: BorderRadius.circular(8),
        color: const Color(0xFF1E1E2E),
        child: Container(
          width: 250,
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            border: Border.all(color: const Color(0xFF2D2D3D)),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text('Show/Hide Columns', style: TextStyle(fontWeight: FontWeight.bold, color: Colors.white)),
                  IconButton(
                    icon: Icon(Icons.close, size: 18, color: Colors.white54),
                    onPressed: () => setState(() => _showColumnSelector = false),
                    padding: EdgeInsets.zero,
                    constraints: BoxConstraints(),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Row(
                children: [
                  TextButton(
                    onPressed: () => setState(() => _visibleColumns = Set.from(_properties)),
                    child: Text('All', style: TextStyle(fontSize: 11)),
                  ),
                  TextButton(
                    onPressed: () => setState(() => _visibleColumns.clear()),
                    child: Text('None', style: TextStyle(fontSize: 11)),
                  ),
                ],
              ),
              Divider(color: const Color(0xFF2D2D3D)),
              Container(
                constraints: BoxConstraints(maxHeight: 300),
                child: SingleChildScrollView(
                  child: Column(
                    children: _properties.map((prop) {
                      final isVisible = _visibleColumns.contains(prop);
                      return CheckboxListTile(
                        title: Text(prop, style: TextStyle(fontSize: 12, color: Colors.white)),
                        value: isVisible,
                        dense: true,
                        contentPadding: EdgeInsets.zero,
                        onChanged: (val) {
                          setState(() {
                            if (val == true) {
                              _visibleColumns.add(prop);
                            } else {
                              _visibleColumns.remove(prop);
                            }
                          });
                        },
                      );
                    }).toList(),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  // NEW: Details Sidebar Widget
  Widget _buildDetailsSidebar() {
    return Container(
      width: 350,
      decoration: BoxDecoration(
        color: const Color(0xFF1A1A24),
        border: Border(left: BorderSide(color: const Color(0xFF2D2D3D))),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: const Color(0xFF1E1E2E),
              border: Border(bottom: BorderSide(color: const Color(0xFF2D2D3D))),
            ),
            child: Row(
              children: [
                Icon(Icons.info_outline, size: 18, color: const Color(0xFF6C63FF)),
                const SizedBox(width: 8),
                Text('Object Details', style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold, color: Colors.white)),
              ],
            ),
          ),
          Expanded(
            child: _selectedObjectDetails == null
                ? Center(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(Icons.touch_app, size: 48, color: Colors.white24),
                        const SizedBox(height: 12),
                        Text('Click on a row to view details', style: TextStyle(color: Colors.white38)),
                      ],
                    ),
                  )
                : SingleChildScrollView(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        // Copy button
                        Row(
                          mainAxisAlignment: MainAxisAlignment.end,
                          children: [
                            OutlinedButton.icon(
                              onPressed: () {
                                final jsonStr = const JsonEncoder.withIndent('  ').convert(_selectedObjectDetails);
                                // In web, we'd use html.window.navigator.clipboard.writeText
                                // For now, show snackbar and print
                                print('Copied JSON: $jsonStr');
                                _showSnackBar('Object copied- check console', const Color(0xFF03DAC6));
                              },
                              icon: Icon(Icons.copy, size: 14),
                              label: Text('Copy JSON', style: TextStyle(fontSize: 11)),
                            ),
                          ],
                        ),
                        const SizedBox(height: 8),
                        // Property list
                        ..._selectedObjectDetails!.entries.map((entry) {
                          return Padding(
                            padding: const EdgeInsets.only(bottom: 12),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  entry.key,
                                  style: TextStyle(
                                    fontSize: 11,
                                    color: const Color(0xFF03DAC6),
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                                const SizedBox(height: 4),
                                SelectableText(
                                  entry.value?.toString() ?? 'null',
                                  style: TextStyle(fontSize: 12, color: Colors.white70),
                                ),
                                Divider(color: const Color(0xFF2D2D3D)),
                              ],
                            ),
                          );
                        }),
                      ],
                    ),
                  ),
          ),
        ],
      ),
    );
  }
}
