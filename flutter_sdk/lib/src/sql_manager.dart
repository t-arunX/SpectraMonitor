import 'package:sqflite/sqflite.dart';
import 'package:socket_io_client/socket_io_client.dart' as IO;
import 'i_sql_manager.dart';

class SqlManager implements ISqlManager {
  final Database? _database;
  final String? _databasePath;
  final IO.Socket _socket;
  bool _isInitialized = false;

  // Initialize with either an open Database instance or a path to open it
  SqlManager(this._socket, {Database? database, String? databasePath})
      : _database = database,
        _databasePath = databasePath;

  @override
  Future<Database> get database async {
    if (_database != null) return _database!;
    if (_databasePath != null) {
      return await openDatabase(_databasePath!);
    }
    throw Exception('No database provided to SqlManager');
  }

  @override
  void initialize() {
    if (_isInitialized) return;
    _socket.on('sql_get_schema', (_) => handleGetSchema());
    _socket.on('sql_get_data', (data) => handleGetData(data));
    _socket.on('sql_execute', (data) => handleExecute(data));
    _isInitialized = true;
    
    // Automatically fetch and send schema to server on initialization
    handleGetSchema();
  }

  @override
  void dispose() {
    if (!_isInitialized) return;
    _socket.off('sql_get_schema');
    _socket.off('sql_get_data');
    _socket.off('sql_execute');
    _isInitialized = false;
  }

  @override
  Future<void> handleGetSchema() async {
    try {
      final db = await database;
      // Query sqlite_master for all tables
      final List<Map<String, dynamic>> tables = await db.rawQuery(
        "SELECT name, sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name != 'android_metadata'",
      );
      
      _socket.emit('sql_schema_response', {'tables': tables});
    } catch (e) {
      _socket.emit('sql_error', {'error': e.toString()});
    }
  }

  @override
  Future<void> handleGetData(dynamic data) async {
    try {
      final db = await database;
      final String tableName = data['table'];
      final int limit = data['limit'] ?? 50;
      final int offset = data['offset'] ?? 0;

      // Basic protection against SQL injection for table name (simple alphanumeric check)
      // Ideally, check against known table list.
      if (!RegExp(r'^[a-zA-Z0-9_]+$').hasMatch(tableName)) {
         throw Exception('Invalid table name');
      }

      final List<Map<String, dynamic>> rows = await db.query(
        tableName,
        limit: limit,
        offset: offset,
      );

      _socket.emit('sql_data_response', {
        'table': tableName,
        'rows': rows,
        'offset': offset,
      });
    } catch (e) {
      _socket.emit('sql_error', {'error': e.toString(), 'request': 'get_data'});
    }
  }

  @override
  Future<void> handleExecute(dynamic data) async {
    try {
      final db = await database;
      final String query = data['query'];

      // Trim and determine query type roughly
      final trimmedQuery = query.trim().toUpperCase();
      
      dynamic result;
      if (trimmedQuery.startsWith('SELECT') || trimmedQuery.startsWith('PRAGMA')) {
        result = await db.rawQuery(query);
      } else {
        // For INSERT, UPDATE, DELETE, CREATE, DROP, etc.
        // rawInsert, rawUpdate, rawDelete return counts/IDs. 
        // rawQuery can also run some of these but SQFlite splits them.
        // However, `execute` is for void return queries (DDL).
        // `rawQuery` is generic enough for most things but `execute` handles transactions differently?
        // sqflite's `execute` returns void.
        // Let's try to detect if it's a modification query that yields a result (like count).
        
        if (trimmedQuery.startsWith('INSERT')) {
            result = await db.rawInsert(query);
        } else if (trimmedQuery.startsWith('UPDATE')) {
            result = await db.rawUpdate(query);
        } else if (trimmedQuery.startsWith('DELETE')) {
            result = await db.rawDelete(query);
        } else {
            // DDL or Transaction control (BEGIN, COMMIT) should use execute or transaction objects.
            // But strict TCL via `execute` might be tricky if we want to hold open a transaction scope across signals.
            // For now, allow simple atomic execution.
            await db.execute(query);
            result = 'Success';
        }
      }

      _socket.emit('sql_execute_response', {
        'query': query,
        'result': result,
      });
    } catch (e) {
      _socket.emit('sql_error', {'error': e.toString(), 'query': data['query']});
    }
  }
}
