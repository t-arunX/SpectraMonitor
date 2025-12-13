import 'dart:convert';
import 'dart:io';
import 'dart:developer' as developer;
import 'package:path_provider/path_provider.dart';

class FileInspectorService {
  static void init() {
    _registerFileExtensions();
  }
  
  static Future<developer.ServiceExtensionResponse> _successResponse(Map<String, dynamic> data) async {
    return developer.ServiceExtensionResponse.result(json.encode({'success': true, ...data}));
  }

  static Future<developer.ServiceExtensionResponse> _errorResponse(String message) async {
    return developer.ServiceExtensionResponse.error(
      developer.ServiceExtensionResponse.extensionError,
      message,
    );
  }

  static void _registerFileExtensions() {
    // List Directory
    developer.registerExtension('ext.files.list', (method, parameters) async {
      try {
        final path = parameters['path'];
        final dir = path != null ? Directory(path) : await getApplicationDocumentsDirectory();
        
        if (!await dir.exists()) {
           return _errorResponse('Directory not found: ${dir.path}');
        }

        final entities = await dir.list().toList();
        final List<Map<String, dynamic>> files = [];

        for (final entity in entities) {
          final stat = await entity.stat();
          files.add({
            'name': entity.path.split(Platform.pathSeparator).last,
            'path': entity.path,
            'type': entity is Directory ? 'directory' : 'file',
            'size': stat.size,
            'modified': stat.modified.toIso8601String(),
          });
        }
        
        // Sort: Directories first, then files
        files.sort((a, b) {
          if (a['type'] == b['type']) {
            return (a['name'] as String).compareTo(b['name']);
          }
          return a['type'] == 'directory' ? -1 : 1;
        });

        // Determine parent path
        final parentPath = dir.parent.path;

        return _successResponse({
          'currentPath': dir.path,
          'parentPath': parentPath,
          'files': files,
        });
      } catch (e) {
        return _errorResponse('files.list failed: $e');
      }
    });

    // Read File
    developer.registerExtension('ext.files.read', (method, parameters) async {
      try {
        final path = parameters['path'];
        if (path == null) return _errorResponse('path required');
        
        final file = File(path);
        if (!await file.exists()) return _errorResponse('File not found');
        
        final content = await file.readAsString();
        return _successResponse({'content': content});
      } catch (e) {
        return _errorResponse('files.read failed: $e');
      }
    });

    // Write File
    developer.registerExtension('ext.files.write', (method, parameters) async {
       try {
        final path = parameters['path'];
        final content = parameters['content'];
        if (path == null || content == null) return _errorResponse('path and content required');
        
        final file = File(path);
        await file.writeAsString(content);
        return _successResponse({'success': true});
      } catch (e) {
        return _errorResponse('files.write failed: $e');
      }
    });

    // Delete File/Dir
    developer.registerExtension('ext.files.delete', (method, parameters) async {
      try {
        final path = parameters['path'];
        if (path == null) return _errorResponse('path required');
        
        final type = await FileSystemEntity.type(path);
        if (type == FileSystemEntityType.file) {
          await File(path).delete();
        } else if (type == FileSystemEntityType.directory) {
          await Directory(path).delete(recursive: true);
        } else {
          return _errorResponse('Path not found');
        }
        
        return _successResponse({'success': true});
      } catch (e) {
         return _errorResponse('files.delete failed: $e');
      }
    });
    
    // Create File/Dir
    developer.registerExtension('ext.files.create', (method, parameters) async {
      try {
        final path = parameters['path'];
        final type = parameters['type']; // 'file' or 'directory'
        if (path == null || type == null) return _errorResponse('path and type required');

        if (type == 'directory') {
          await Directory(path).create(recursive: true);
        } else {
          await File(path).create(recursive: true);
        }
        return _successResponse({'success': true});
      } catch (e) {
        return _errorResponse('files.create failed: $e');
      }
    });

    // Rename
    developer.registerExtension('ext.files.rename', (method, parameters) async {
       try {
         final oldPath = parameters['oldPath'];
         final newPath = parameters['newPath'];
         if (oldPath == null || newPath == null) return _errorResponse('oldPath and newPath required');

         final type = await FileSystemEntity.type(oldPath);
         if (type == FileSystemEntityType.file) {
            await File(oldPath).rename(newPath);
         } else if (type == FileSystemEntityType.directory) {
            await Directory(oldPath).rename(newPath);
         } else {
            return _errorResponse('Path not found');
         }
         return _successResponse({'success': true});
       } catch (e) {
         return _errorResponse('files.rename failed: $e');
       }
    });

    // Get Roots
    developer.registerExtension('ext.files.roots', (method, parameters) async {
       try {
         final docs = await getApplicationDocumentsDirectory();
         final temp = await getTemporaryDirectory();
         // iOS library dir support
         Directory? support;
         if (Platform.isIOS || Platform.isMacOS) {
            try {
               support = await getLibraryDirectory();
            } catch (_) {}
         }
         
         final roots = [
           {'name': 'Documents', 'path': docs.path},
           {'name': 'Temporary', 'path': temp.path},
           if (support != null) {'name': 'Library', 'path': support.path},
         ];
         
         return _successResponse({'roots': roots});
       } catch (e) {
         return _errorResponse('files.roots failed: $e');
       }
    });
  }
}
