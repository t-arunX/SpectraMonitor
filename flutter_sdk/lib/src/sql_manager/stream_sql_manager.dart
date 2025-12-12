import 'dart:async';
import 'package:sqflite/sqflite.dart';
import 'i_sql_manager.dart';

/// Stream-based SQL Manager for testing
/// Uses Dart Streams instead of socket.io for communication
class StreamSqlManager implements ISqlManager {
  final Database? _database;
  final String? _databasePath;
  
  // Input stream: receives commands from "server"
  final StreamController<SqlCommand> _commandController;
  
  // Output stream: sends responses to "server"
  final StreamController<SqlResponse> _responseController;
  
  bool _isInitialized = false;
  StreamSubscription? _commandSubscription;

  StreamSqlManager({
    Database? database,
    String? databasePath,
    StreamController<SqlCommand>? commandController,
    StreamController<SqlResponse>? responseController,
  })  : _database = database,
        _databasePath = databasePath,
        _commandController = commandController ?? StreamController<SqlCommand>(),
        _responseController = responseController ?? StreamController<SqlResponse>();

  /// Stream to listen for responses
  Stream<SqlResponse> get responseStream => _responseController.stream;
  
  /// Sink to send commands
  StreamSink<SqlCommand> get commandSink => _commandController.sink;

  @override
  Future<Database> get database async {
    if (_database != null) return _database!;
    if (_databasePath != null) {
      return await openDatabase(_databasePath!);
    }
    throw Exception('No database provided to StreamSqlManager');
  }

  @override
  void initialize() {
    if (_isInitialized) return;
    
    // Listen to incoming commands
    _commandSubscription = _commandController.stream.listen((command) {
      switch (command.type) {
        case SqlCommandType.getSchema:
          handleGetSchema();
          break;
        case SqlCommandType.getData:
          handleGetData(command.data);
          break;
        case SqlCommandType.execute:
          handleExecute(command.data);
          break;
      }
    });
    
    _isInitialized = true;
    
    // Automatically fetch and send schema on initialization
    handleGetSchema();
  }

  @override
  void dispose() {
    if (!_isInitialized) return;
    _commandSubscription?.cancel();
    _commandController.close();
    _responseController.close();
    _isInitialized = false;
  }

  @override
  Future<void> handleGetSchema() async {
    try {
      final db = await database;
      final List<Map<String, dynamic>> tables = await db.rawQuery(
        "SELECT name, sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name != 'android_metadata'",
      );
      
      _responseController.add(SqlResponse(
        type: SqlResponseType.schema,
        data: {'tables': tables},
      ));
    } catch (e) {
      _responseController.add(SqlResponse(
        type: SqlResponseType.error,
        data: {'error': e.toString(), 'request': 'get_schema'},
      ));
    }
  }

  @override
  Future<void> handleGetData(dynamic data) async {
    try {
      final db = await database;
      final String tableName = data['table'];
      final int limit = data['limit'] ?? 50;
      final int offset = data['offset'] ?? 0;

      if (!RegExp(r'^[a-zA-Z0-9_]+$').hasMatch(tableName)) {
        throw Exception('Invalid table name');
      }

      final List<Map<String, dynamic>> rows = await db.query(
        tableName,
        limit: limit,
        offset: offset,
      );

      _responseController.add(SqlResponse(
        type: SqlResponseType.data,
        data: {
          'table': tableName,
          'rows': rows,
          'offset': offset,
        },
      ));
    } catch (e) {
      _responseController.add(SqlResponse(
        type: SqlResponseType.error,
        data: {'error': e.toString(), 'request': 'get_data'},
      ));
    }
  }

  @override
  Future<void> handleExecute(dynamic data) async {
    try {
      final db = await database;
      final String query = data['query'];

      final trimmedQuery = query.trim().toUpperCase();
      
      dynamic result;
      if (trimmedQuery.startsWith('SELECT') || trimmedQuery.startsWith('PRAGMA')) {
        result = await db.rawQuery(query);
      } else {
        if (trimmedQuery.startsWith('INSERT')) {
          result = await db.rawInsert(query);
        } else if (trimmedQuery.startsWith('UPDATE')) {
          result = await db.rawUpdate(query);
        } else if (trimmedQuery.startsWith('DELETE')) {
          result = await db.rawDelete(query);
        } else {
          await db.execute(query);
          result = 'Success';
        }
      }

      _responseController.add(SqlResponse(
        type: SqlResponseType.executeResult,
        data: {
          'query': query,
          'result': result,
        },
      ));
    } catch (e) {
      _responseController.add(SqlResponse(
        type: SqlResponseType.error,
        data: {'error': e.toString(), 'query': data['query']},
      ));
    }
  }
}

/// Command types for SQL operations
enum SqlCommandType {
  getSchema,
  getData,
  execute,
}

/// Response types for SQL operations
enum SqlResponseType {
  schema,
  data,
  executeResult,
  error,
}

/// Command sent to SQL Manager
class SqlCommand {
  final SqlCommandType type;
  final Map<String, dynamic>? data;

  SqlCommand({
    required this.type,
    this.data,
  });
}

/// Response from SQL Manager
class SqlResponse {
  final SqlResponseType type;
  final Map<String, dynamic> data;

  SqlResponse({
    required this.type,
    required this.data,
  });
}
