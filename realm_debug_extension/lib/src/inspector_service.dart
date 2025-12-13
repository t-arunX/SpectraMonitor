import 'dart:convert';
import 'dart:developer' as developer;
import 'package:realm/realm.dart';
import 'realm_bridge.dart';

class InspectorService {
  InspectorService._();
  static final InspectorService instance = InspectorService._();

  bool _initialized = false;
  RealmBridge? _bridge;
  Realm? _activeRealm;
  Configuration? _realmConfig;

  /// Get current Realm instance
  Realm? get realm => _activeRealm;

  /// Register a Realm instance for inspection
  void registerRealm(Realm realm) {
    _activeRealm = realm;
    _realmConfig = realm.config;
    _bridge = RealmBridge(realm, _onRealmChanged);
    _bridge!.startListening();
    print('RealmInspector: Realm registered with ${realm.config.schemaObjects.length} schemas');
  }

  /// Initialize service extensions
  void init() {
    if (_initialized) return;
    _initialized = true;

    _registerGetSchemaExtension();
    _registerGetObjectsExtension();
    _registerSetPropertyExtension();
    _registerAddObjectExtension();
    _registerDeleteObjectExtension();
    _registerDeleteAllExtension();
    _registerGetRealmInfoExtension();
    _registerRestartRealmExtension();
    _registerExportExtension();
    _registerGetLinkedObjectExtension();
    _registerImportExtension();
    _registerGlobalSearchExtension();

    print('RealmInspector: Service initialized with all extensions');
  }

  // ============== Extension Registrations ==============

  void _registerGetRealmInfoExtension() {
    developer.registerExtension('ext.realm.getInfo', (method, parameters) async {
      if (_activeRealm == null) {
        return _errorResponse('No active Realm found.');
      }

      try {
        final config = _activeRealm!.config;
        final info = {
          'schemaVersion': config is LocalConfiguration ? config.schemaVersion : 0,
          'path': config.path,
          'isReadOnly': config is LocalConfiguration ? config.isReadOnly : false,
          'schemaCount': config.schemaObjects.length,
          'isClosed': _activeRealm!.isClosed,
          'schemas': config.schemaObjects.map((s) => {
            'name': s.name,
            'propertyCount': s.length,
            'baseType': s.baseType.toString(),
            'count': _activeRealm!.dynamic.all(s.name).length,
          }).toList(),
        };

        return _successResponse(info);
      } catch (e) {
        return _errorResponse('getInfo failed: $e');
      }
    });
  }

  void _registerGetSchemaExtension() {
    developer.registerExtension('ext.realm.getSchema', (method, parameters) async {
      if (_activeRealm == null) {
        return _errorResponse('No active Realm found.');
      }

      try {
        final schemas = _activeRealm!.config.schemaObjects.map((schema) {
          return {
            'name': schema.name,
            'baseType': schema.baseType.toString(),
            'properties': schema.map((prop) => {
              'name': prop.name,
              'type': prop.propertyType.toString(),
              'optional': prop.optional,
              'primaryKey': prop.primaryKey,
              'collectionType': prop.collectionType.toString(),
              'linkTarget': prop.linkTarget,
            }).toList(),
          };
        }).toList();

        final schemaNames = _activeRealm!.config.schemaObjects.map((s) => s.name).toList();

        return _successResponse({
          'schemas': schemaNames,
          'schemaDetails': schemas,
          'schemaVersion': _activeRealm!.config is LocalConfiguration ? (_activeRealm!.config as LocalConfiguration).schemaVersion : 0,
        });
      } catch (e) {
        return _errorResponse('getSchema failed: $e');
      }
    });
  }

  void _registerGetObjectsExtension() {
    developer.registerExtension('ext.realm.getObjects', (method, parameters) async {
      if (_activeRealm == null) {
        return _errorResponse('No active Realm found.');
      }

      final className = parameters['className'];
      final limitStr = parameters['limit'];
      final offsetStr = parameters['offset'];
      final searchQuery = parameters['search'];

      final sortProperty = parameters['sortProperty'];
      final sortAscending = parameters['sortAscending'] != 'false';

      if (className == null) {
        return _errorResponse('className parameter is required.');
      }

      final limit = int.tryParse(limitStr ?? '100') ?? 100;
      final offset = int.tryParse(offsetStr ?? '0') ?? 0;

      try {
        final objectList = _getFilteredObjects(className, parameters.cast<String, String?>());

        final schema = _activeRealm!.config.schemaObjects.firstWhere(
          (s) => s.name == className,
          orElse: () => throw Exception('Schema $className not found'),
        );

        // Get property info
        final propertyInfo = schema.map((prop) => {
          'name': prop.name,
          'type': prop.propertyType.toString(),
          'optional': prop.optional,
          'primaryKey': prop.primaryKey,
          'collectionType': prop.collectionType.toString(),
          'linkTarget': prop.linkTarget,
        }).toList();

        // Find if there's a primary key
        final hasPrimaryKey = schema.any((p) => p.primaryKey);

        final totalCount = objectList.length;

        // Apply pagination
        final paginatedList = objectList.skip(offset).take(limit).toList();

        // Serialize objects
        final objects = <Map<String, dynamic>>[];
        var index = offset;
        for (final obj in paginatedList) {
          final objMap = _serializeObject(obj, schema);
          objMap['_index'] = index;
          objects.add(objMap);
          index++;
        }

        return _successResponse({
          'className': className,
          'totalCount': totalCount,
          'offset': offset,
          'limit': limit,
          'returnedCount': objects.length,
          'hasPrimaryKey': hasPrimaryKey,
          'objects': objects,
          'properties': schema.map((p) => p.name).toList(),
          'propertyInfo': propertyInfo,
          'searchQuery': searchQuery,
          'sortProperty': sortProperty,
          'sortAscending': sortAscending,
        });
      } catch (e) {
        return _errorResponse('getObjects failed: $e');
      }
    });
  }

  void _registerSetPropertyExtension() {
    developer.registerExtension('ext.realm.setProperty', (method, parameters) async {
      if (_activeRealm == null) {
        return _errorResponse('No active Realm found.');
      }

      final className = parameters['className'];
      final primaryKeyValue = parameters['primaryKey'];
      final objectIndex = parameters['objectIndex'];
      final propertyName = parameters['propertyName'];
      final newValue = parameters['value'];
      final valueType = parameters['valueType'] ?? 'string';

      if (className == null || propertyName == null) {
        return _errorResponse('Missing required parameters: className, propertyName');
      }
      
      if (primaryKeyValue == null && objectIndex == null) {
        return _errorResponse('Either primaryKey or objectIndex is required');
      }

      try {
        final schema = _activeRealm!.config.schemaObjects.firstWhere((s) => s.name == className);
        final targetProp = schema.firstWhere((p) => p.name == propertyName);
        
        RealmObjectBase? targetObj;

        if (primaryKeyValue != null) {
          // Use primary key lookup
          final pkProp = schema.where((p) => p.primaryKey).firstOrNull;
          if (pkProp != null) {
            final results = _activeRealm!.dynamic.all(className);
            for (final obj in results) {
              final pkValue = obj.dynamic.get(pkProp.name);
              if (pkValue.toString() == primaryKeyValue) {
                targetObj = obj;
                break;
              }
            }
          }
        } else if (objectIndex != null) {
          // Use index-based lookup with filters
          final idx = int.tryParse(objectIndex);
          if (idx != null) {
             final results = _getFilteredObjects(className, parameters.cast<String, String?>());
             if (idx >= 0 && idx < results.length) {
               targetObj = results[idx];
             }
          }
        }

        if (targetObj == null) {
          return _errorResponse('Object not found');
        }

        // Convert value based on type
        dynamic convertedValue = _convertValue(newValue, valueType, targetProp);

        _activeRealm!.write(() {
          targetObj!.dynamic.set(propertyName, convertedValue);
        });

        return _successResponse({'success': true, 'updated': propertyName});
      } catch (e) {
        return _errorResponse('setProperty failed: $e');
      }
    });
  }

  void _registerAddObjectExtension() {
    developer.registerExtension('ext.realm.addObject', (method, parameters) async {
      if (_activeRealm == null) {
        return _errorResponse('No active Realm found.');
      }

      final className = parameters['className'];
      final objectDataJson = parameters['objectData'];

      if (className == null || objectDataJson == null) {
        return _errorResponse('Missing required parameters: className, objectData');
      }

      try {
        final objectData = jsonDecode(objectDataJson) as Map<String, dynamic>;
        
        // Find the primary key property
        final schema = _activeRealm!.config.schemaObjects.firstWhere((s) => s.name == className);
        final pkProp = schema.where((p) => p.primaryKey).firstOrNull;
        
        _activeRealm!.write(() {
          // Create the object with primary key if it exists
          final newObj = pkProp != null
              ? _activeRealm!.dynamic.create(className, primaryKey: objectData[pkProp.name])
              : _activeRealm!.dynamic.create(className);
          
          // Set all other properties
          for (final entry in objectData.entries) {
            if (pkProp == null || entry.key != pkProp.name) {
              try {
                newObj.dynamic.set(entry.key, entry.value);
              } catch (e) {
                // Skip properties that can't be set
              }
            }
          }
        });

        return _successResponse({'success': true, 'message': 'Object added to $className'});
      } catch (e) {
        return _errorResponse('addObject failed: $e');
      }
    });
  }

  void _registerDeleteObjectExtension() {
    developer.registerExtension('ext.realm.deleteObject', (method, parameters) async {
      if (_activeRealm == null) {
        return _errorResponse('No active Realm found.');
      }

      final className = parameters['className'];
      final primaryKeyValue = parameters['primaryKey'];
      final objectIndex = parameters['objectIndex'];

      if (className == null) {
        return _errorResponse('Missing required parameter: className');
      }
      
      if (primaryKeyValue == null && objectIndex == null) {
        return _errorResponse('Either primaryKey or objectIndex is required');
      }

      try {
        final schema = _activeRealm!.config.schemaObjects.firstWhere((s) => s.name == className);

        RealmObjectBase? targetObj;

        if (primaryKeyValue != null) {
          // Use primary key lookup
          final pkProp = schema.where((p) => p.primaryKey).firstOrNull;
          if (pkProp != null) {
            final results = _activeRealm!.dynamic.all(className);
            for (final obj in results) {
              final pkValue = obj.dynamic.get(pkProp.name);
              if (pkValue.toString() == primaryKeyValue) {
                targetObj = obj;
                break;
              }
            }
          }
        } else if (objectIndex != null) {
          // Use index-based lookup with filters
          final idx = int.tryParse(objectIndex);
           if (idx != null) {
             final results = _getFilteredObjects(className, parameters.cast<String, String?>());
             if (idx >= 0 && idx < results.length) {
               targetObj = results[idx];
             }
          }
        }

        if (targetObj == null) {
          return _errorResponse('Object not found');
        }

        _activeRealm!.write(() {
          _activeRealm!.delete(targetObj!);
        });

        return _successResponse({'success': true, 'deleted': primaryKeyValue ?? 'index:$objectIndex'});
      } catch (e) {
        return _errorResponse('deleteObject failed: $e');
      }
    });
  }

  void _registerDeleteAllExtension() {
    developer.registerExtension('ext.realm.deleteAll', (method, parameters) async {
      if (_activeRealm == null) {
        return _errorResponse('No active Realm found.');
      }

      final className = parameters['className'];

      try {
        if (className != null) {
          // Delete all objects of a specific type
          final results = _activeRealm!.dynamic.all(className);
          final count = results.length;
          
          _activeRealm!.write(() {
            _activeRealm!.deleteMany(results);
          });

          return _successResponse({'success': true, 'deletedCount': count, 'className': className});
        } else {
          // Delete ALL data from the Realm
          _activeRealm!.write(() {
            _activeRealm!.deleteAll();
          });

          return _successResponse({'success': true, 'message': 'All data deleted from Realm'});
        }
      } catch (e) {
        return _errorResponse('deleteAll failed: $e');
      }
    });
  }

  void _registerRestartRealmExtension() {
    developer.registerExtension('ext.realm.restart', (method, parameters) async {
      if (_activeRealm == null || _realmConfig == null) {
        return _errorResponse('No active Realm found.');
      }

      try {
        final config = _realmConfig!;
        
        // Close current realm
        _activeRealm!.close();
        _bridge = null;
        
        // Reopen with same config
        _activeRealm = Realm(config);
        _bridge = RealmBridge(_activeRealm!, _onRealmChanged);
        _bridge!.startListening();

        return _successResponse({
          'success': true, 
          'message': 'Realm restarted successfully',
          'schemaCount': _activeRealm!.config.schemaObjects.length,
        });
      } catch (e) {
        return _errorResponse('restart failed: $e');
      }
    });
  }

  // ============== Helper Methods ==============

  List<RealmObjectBase> _getFilteredObjects(String className, Map<String, String?> params) {
    if (_activeRealm == null) return [];
    
    var results = _activeRealm!.dynamic.all(className);
    
    final customQuery = params['customQuery'];
    final searchQuery = params['search'];
    final searchProperty = params['searchProperty'];
    final sortProperty = params['sortProperty'];
    final sortAscending = params['sortAscending'] != 'false';

    // Apply custom query
    if (customQuery != null && customQuery.isNotEmpty) {
       try { results = results.query(customQuery); } catch (_) {}
    }

    var objectList = results.toList();

    // Apply manual search
    if (customQuery == null && searchQuery != null && searchQuery.isNotEmpty) {
      final schema = _activeRealm!.config.schemaObjects.firstWhere((s) => s.name == className);
      final query = searchQuery.toLowerCase();
      objectList = objectList.where((obj) {
         if (searchProperty != null && searchProperty.isNotEmpty) {
            try {
              final val = obj.dynamic.get(searchProperty);
              return val?.toString().toLowerCase().contains(query) ?? false;
            } catch (_) { return false; }
         } else {
             for (final prop in schema) {
                try {
                  final val = obj.dynamic.get(prop.name);
                  if (val?.toString().toLowerCase().contains(query) ?? false) return true;
                } catch (_) {}
             }
             return false;
         }
      }).toList();
    }

    // Apply sorting
    if (sortProperty != null && sortProperty.isNotEmpty) {
      objectList.sort((a, b) {
           try {
             final aVal = a.dynamic.get(sortProperty);
             final bVal = b.dynamic.get(sortProperty);
             
              int comparison = 0;
              if (aVal == null && bVal == null) {
                comparison = 0;
              } else if (aVal == null) {
                comparison = -1;
              } else if (bVal == null) {
                comparison = 1;
              } else if (aVal is Comparable && bVal is Comparable) {
                comparison = aVal.compareTo(bVal);
              } else {
                comparison = aVal.toString().compareTo(bVal.toString());
              }
              
              return sortAscending ? comparison : -comparison;
           } catch (_) { return 0; }
      });
    }
    
    return objectList;
  }

  Map<String, dynamic> _serializeObject(RealmObjectBase obj, SchemaObject schema) {
    final objMap = <String, dynamic>{};
    for (final prop in schema) {
      try {
        // Handle all properties via dynamic.get() first
        // This avoids the issue with getList<dynamic>() throwing serialization errors
        // when the specific type is required
        final value = obj.dynamic.get(prop.name);
        
        // Check if property is a list type based on schema
        final isList = prop.collectionType == RealmCollectionType.list;
        
        if (isList) {
          if (value is Iterable) { // RealmList implements Iterable
             if (prop.linkTarget == null) {
               // For primitive lists (List<String>, List<int>, etc.), serialize the values
               // Convert to List in case it's a RealmList<T>
               objMap[prop.name] = {'_type': 'PrimitiveList', '_count': value.length, '_values': value.toList()};
             } else {
                // For object lists (RealmList<RealmObject>), serialize as summary
                objMap[prop.name] = {'_type': 'RealmList', '_count': value.length};
             }
          } else {
             // Should not happen for lists, but handle gracefully
             objMap[prop.name] = {'_type': 'List', '_value': 'Unknown list type: ${value.runtimeType}'};
          }
          continue;
        } 
        
        // Handle non-list properties
        if (value is RealmObject) {
          objMap[prop.name] = {'_type': 'RealmObject', '_value': value.hashCode.toString()};
        } else if (value is DateTime) {
          objMap[prop.name] = value.toIso8601String();
        } else if (value is ObjectId) {
          objMap[prop.name] = value.toString();
        } else if (value is Uuid) {
          objMap[prop.name] = value.toString();
        } else {
          objMap[prop.name] = value;
        }
      } catch (e) {
        objMap[prop.name] = {'_error': e.toString()};
      }
    }
    return objMap;
  }

  dynamic _convertValue(String? valueStr, String valueType, SchemaProperty prop) {
    if (valueStr == null || valueStr == 'null') return null;
    
    switch (valueType) {
      case 'int':
        return int.tryParse(valueStr);
      case 'double':
        return double.tryParse(valueStr);
      case 'bool':
        return valueStr.toLowerCase() == 'true';
      case 'datetime':
        return DateTime.tryParse(valueStr);
      default:
        return valueStr;
    }
  }

  developer.ServiceExtensionResponse _successResponse(Map<String, dynamic> data) {
    return developer.ServiceExtensionResponse.result(jsonEncode(data));
  }

  developer.ServiceExtensionResponse _errorResponse(String message) {
    return developer.ServiceExtensionResponse.error(
      developer.ServiceExtensionResponse.extensionError,
      message,
    );
  }

  void _onRealmChanged(Map<String, dynamic> changeData) {
    developer.postEvent('realm_extension.object_changed', changeData);
  }

  // ============== Export Extension ==============

  void _registerExportExtension() {
    developer.registerExtension('ext.realm.export', (method, parameters) async {
      if (_activeRealm == null) {
        return _errorResponse('No active Realm found.');
      }

      final className = parameters['className'];

      try {
        final exportData = <String, dynamic>{
          'exportedAt': DateTime.now().toIso8601String(),
          'collections': <String, dynamic>{},
        };

        if (className != null) {
          // Export single collection
          final objects = _exportCollection(className);
          exportData['collections'] = {className: objects};
        } else {
          // Export all collections
          for (final schema in _activeRealm!.config.schemaObjects) {
            final objects = _exportCollection(schema.name);
            (exportData['collections'] as Map<String, dynamic>)[schema.name] = objects;
          }
        }

        return _successResponse(exportData);
      } catch (e) {
        return _errorResponse('export failed: $e');
      }
    });
  }

  void _registerImportExtension() {
    developer.registerExtension('ext.realm.import', (method, parameters) async {
      if (_activeRealm == null) {
        return _errorResponse('No active Realm found.');
      }

      final className = parameters['className'];
      final jsonContent = parameters['jsonContent'];

      if (className == null || jsonContent == null) {
        return _errorResponse('Missing required parameters: className, jsonContent');
      }

      try {
        final List<dynamic> objects = jsonDecode(jsonContent);
        final schema = _activeRealm!.config.schemaObjects.firstWhere((s) => s.name == className);
        final pkProp = schema.where((p) => p.primaryKey).firstOrNull;

        int importedCount = 0;
        _activeRealm!.write(() {
          for (final item in objects) {
            final map = item is Map<String, dynamic> ? item : <String, dynamic>{};
            if (map.isNotEmpty) {
                 final convertedMap = _prepareImportMap(map, schema);
                 final pkVal = pkProp != null ? convertedMap[pkProp.name] : null;
                 
                 dynamic obj;

                 if (pkProp != null && pkVal != null) {
                    // Try to find existing
                    obj = _activeRealm!.dynamic.find(className, pkVal);
                 }

                 if (obj == null) {
                    obj = (pkProp != null && pkVal != null)
                        ? _activeRealm!.dynamic.create(className, primaryKey: pkVal)
                        : _activeRealm!.dynamic.create(className);
                 }
                 
                 // Update properties
                 for (final entry in convertedMap.entries) {
                    if (pkProp == null || entry.key != pkProp.name) {
                       try {
                          obj.dynamic.set(entry.key, entry.value);
                       } catch (e) {
                          // ignore set errors
                       }
                    }
                 }
                 importedCount++;
            }
          }
        });

        return _successResponse({'success': true, 'count': importedCount});
      } catch (e) {
        return _errorResponse('import failed: $e');
      }
    });
  }

  void _registerGlobalSearchExtension() {
    developer.registerExtension('ext.realm.globalSearch', (method, parameters) async {
       if (_activeRealm == null) return _errorResponse('No active Realm');
       final query = parameters['query'] ?? '';
       if (query.isEmpty) return _successResponse({'results': []});
       
       final results = <Map<String, dynamic>>[];
       final schemas = _activeRealm!.config.schemaObjects;
       
       for (final schema in schemas) {
          final stringProps = schema.where((p) => p.propertyType.toString().toLowerCase().contains('string')).toList();
          if (stringProps.isEmpty) continue;
          
          final queryParts = stringProps.map((p) => '${p.name} CONTAINS[c] "$query"').toList();
          final rql = queryParts.join(' OR ');
          
          try {
             final matches = _activeRealm!.dynamic.all(schema.name).query(rql).take(5).toList();
             if (matches.isNotEmpty) {
                final pkProp = schema.where((p) => p.primaryKey).firstOrNull;
                final displayProp = stringProps.first; 
                
                final matchData = matches.map((obj) {
                    dynamic pkVal;
                    if (pkProp != null) {
                       pkVal = obj.dynamic.get(pkProp.name);
                    }
                    final displayVal = obj.dynamic.get(displayProp.name);

                   return {
                      'primaryKey': pkVal?.toString(),
                      'display': displayVal?.toString() ?? 'Object',
                      'summary': '${displayProp.name}: $displayVal'
                   };
                }).toList();
                
                results.add({
                   'className': schema.name,
                   'matches': matchData
                });
             }
          } catch (e) {
             // Ignore
          }
       }
       return _successResponse({'results': results});
    });
  }

  Map<String, dynamic> _prepareImportMap(Map<String, dynamic> input, SchemaObject schema) {
     final output = <String, dynamic>{};
     for (final prop in schema) {
        if (input.containsKey(prop.name)) {
           final val = input[prop.name];
           if (val == null) {
              output[prop.name] = null;
              continue;
           }
           
           final typeStr = prop.propertyType.toString().toLowerCase();
           
           // Basic conversions
           // DateTime / Timestamp
           if (typeStr.contains('date') || typeStr.contains('timestamp')) {
              if (val is String) output[prop.name] = DateTime.tryParse(val) ?? val;
              else output[prop.name] = val;
           } else if (typeStr.contains('objectid') && val is String) {
               try { output[prop.name] = ObjectId.fromHexString(val); } catch(_) { output[prop.name] = val; }
           } else if (typeStr.contains('uuid') && val is String) {
               try { output[prop.name] = Uuid.fromString(val); } catch(_) { output[prop.name] = val; }
           } else {
              output[prop.name] = val;
           }
        }
     }
     return output;
  }

  List<Map<String, dynamic>> _exportCollection(String className) {
    final results = _activeRealm!.dynamic.all(className);
    final schema = _activeRealm!.config.schemaObjects.firstWhere((s) => s.name == className);
    
    final objects = <Map<String, dynamic>>[];
    for (final obj in results) {
      final objMap = _serializeObjectForExport(obj, schema);
      objects.add(objMap);
    }
    return objects;
  }

  Map<String, dynamic> _serializeObjectForExport(RealmObjectBase obj, SchemaObject schema) {
    final objMap = <String, dynamic>{};
    for (final prop in schema) {
      try {
        // Check if property is a list type
        final isList = prop.collectionType == RealmCollectionType.list;
        
        dynamic value;
        if (isList) {
          // Use getList() for list properties
          final list = obj.dynamic.getList<dynamic>(prop.name);
          // For primitive lists, export the values directly
          if (prop.linkTarget == null) {
            objMap[prop.name] = list.toList();
            continue;
          } else {
            // For object lists, keep as RealmList to handle below
            value = list;
          }
        } else {
          // Use get() for non-list properties
          value = obj.dynamic.get(prop.name);
        }
        
        if (value is RealmObject) {
          // For linked objects, export primary key reference
          final linkedSchema = _activeRealm!.config.schemaObjects.firstWhere(
            (s) => s.name == prop.linkTarget,
            orElse: () => schema,
          );
          final pkProp = linkedSchema.where((p) => p.primaryKey).firstOrNull;
          if (pkProp != null) {
            objMap[prop.name] = {'_ref': value.dynamic.get(pkProp.name)};
          } else {
            objMap[prop.name] = {'_type': 'RealmObject'};
          }
        } else if (value is RealmList) {
          objMap[prop.name] = {'_type': 'RealmList', '_count': value.length};
        } else if (value is DateTime) {
          objMap[prop.name] = value.toIso8601String();
        } else if (value is ObjectId) {
          objMap[prop.name] = value.toString();
        } else if (value is Uuid) {
          objMap[prop.name] = value.toString();
        } else {
          objMap[prop.name] = value;
        }
      } catch (e) {
        objMap[prop.name] = null;
      }
    }
    return objMap;
  }

  // ============== Linked Object Extension ==============

  void _registerGetLinkedObjectExtension() {
    developer.registerExtension('ext.realm.getLinkedObject', (method, parameters) async {
      if (_activeRealm == null) {
        return _errorResponse('No active Realm found.');
      }

      final sourceClassName = parameters['sourceClassName'];
      final sourceIndex = parameters['sourceIndex'];
      final propertyName = parameters['propertyName'];

      if (sourceClassName == null || sourceIndex == null || propertyName == null) {
        return _errorResponse('Missing required parameters');
      }

      try {
        final idx = int.tryParse(sourceIndex);
        if (idx == null) {
          return _errorResponse('Invalid sourceIndex');
        }

        final results = _getFilteredObjects(sourceClassName, parameters.cast<String, String?>());
        if (idx < 0 || idx >= results.length) {
          return _errorResponse('Object index out of range (count: ${results.length}, idx: $idx)');
        }

        final sourceObj = results[idx];
        final linkedValue = sourceObj.dynamic.get(propertyName);

        if (linkedValue == null) {
          return _successResponse({'found': false, 'reason': 'Property is null'});
        }

        if (linkedValue is RealmObject) {
          // Find the target schema
          final sourceSchema = _activeRealm!.config.schemaObjects.firstWhere(
            (s) => s.name == sourceClassName,
          );
          final prop = sourceSchema.firstWhere((p) => p.name == propertyName);
          final targetClassName = prop.linkTarget;

          if (targetClassName == null) {
            return _errorResponse('No link target found');
          }

          // Find the linked object's index in its collection
          final targetResults = _activeRealm!.dynamic.all(targetClassName);
          var linkedIndex = -1;
          for (var i = 0; i < targetResults.length; i++) {
            if (identical(targetResults[i], linkedValue)) {
              linkedIndex = i;
              break;
            }
          }

          return _successResponse({
            'found': true,
            'targetClassName': targetClassName,
            'targetIndex': linkedIndex,
          });
        } else if (linkedValue is RealmList) {
          return _successResponse({
            'found': true,
            'isList': true,
            'count': linkedValue.length,
          });
        }

        return _successResponse({'found': false, 'reason': 'Not a linked object'});
      } catch (e) {
        return _errorResponse('getLinkedObject failed: $e');
      }
    });
  }


}
