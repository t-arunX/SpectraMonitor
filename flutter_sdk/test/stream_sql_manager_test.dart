import 'dart:async';
import 'package:flutter_test/flutter_test.dart';
import 'package:spectra_monitor/src/sql_manager/stream_sql_manager.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart';

/// Example test demonstrating StreamSqlManager usage
void main() {
  // Initialize FFI for testing
  sqfliteFfiInit();
  
  group('StreamSqlManager Tests', () {
    late Database database;
    late StreamSqlManager sqlManager;
    late StreamController<SqlCommand> commandController;
    late StreamController<SqlResponse> responseController;
    
    setUp(() async {
      // Use in-memory database for testing
      database = await databaseFactoryFfi.openDatabase(
        inMemoryDatabasePath,
        options: OpenDatabaseOptions(
          version: 1,
          onCreate: (db, version) async {
            // Create test table
            await db.execute('''
              CREATE TABLE users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL
              )
            ''');
            
            // Insert test data
            await db.insert('users', {'name': 'John Doe', 'email': 'john@example.com'});
            await db.insert('users', {'name': 'Jane Smith', 'email': 'jane@example.com'});
          },
        ),
      );
      
      commandController = StreamController<SqlCommand>();
      responseController = StreamController<SqlResponse>();
      
      sqlManager = StreamSqlManager(
        database: database,
        commandController: commandController,
        responseController: responseController,
      );
    });
    
    tearDown(() async {
      sqlManager.dispose();
      await database.close();
    });
    
    test('should automatically send schema on initialization', () async {
      final responses = <SqlResponse>[];
      
      // Listen to responses
      final subscription = sqlManager.responseStream.listen((response) {
        responses.add(response);
      });
      
      // Initialize (should automatically send schema)
      sqlManager.initialize();
      
      // Wait for async operation
      await Future.delayed(Duration(milliseconds: 100));
      
      expect(responses.length, 1);
      expect(responses[0].type, SqlResponseType.schema);
      expect(responses[0].data['tables'], isA<List>());
      
      await subscription.cancel();
    });
    
    test('should handle getData command', () async {
      sqlManager.initialize();
      
      final responseFuture = sqlManager.responseStream
          .where((r) => r.type == SqlResponseType.data)
          .first;
      
      // Send getData command
      sqlManager.commandSink.add(SqlCommand(
        type: SqlCommandType.getData,
        data: {
          'table': 'users',
          'limit': 10,
          'offset': 0,
        },
      ));
      
      final response = await responseFuture.timeout(Duration(seconds: 2));
      
      expect(response.type, SqlResponseType.data);
      expect(response.data['table'], 'users');
      expect(response.data['rows'], isA<List>());
      expect(response.data['rows'].length, 2);
    });
    
    test('should handle execute INSERT command', () async {
      sqlManager.initialize();
      
      final responseFuture = sqlManager.responseStream
          .where((r) => r.type == SqlResponseType.executeResult)
          .first;
      
      // Send execute command
      sqlManager.commandSink.add(SqlCommand(
        type: SqlCommandType.execute,
        data: {
          'query': "INSERT INTO users (name, email) VALUES ('Bob Wilson', 'bob@example.com')",
        },
      ));
      
      final response = await responseFuture.timeout(Duration(seconds: 2));
      
      expect(response.type, SqlResponseType.executeResult);
      expect(response.data['result'], isA<int>()); // Returns row ID
    });
    
    test('should handle execute SELECT command', () async {
      sqlManager.initialize();
      
      final responseFuture = sqlManager.responseStream
          .where((r) => r.type == SqlResponseType.executeResult)
          .first;
      
      // Send execute command
      sqlManager.commandSink.add(SqlCommand(
        type: SqlCommandType.execute,
        data: {
          'query': "SELECT * FROM users WHERE name LIKE '%John%'",
        },
      ));
      
      final response = await responseFuture.timeout(Duration(seconds: 2));
      
      expect(response.type, SqlResponseType.executeResult);
      expect(response.data['result'], isA<List>());
      expect(response.data['result'].length, 1);
    });
    
    test('should handle errors gracefully', () async {
      sqlManager.initialize();
      
      final responseFuture = sqlManager.responseStream
          .where((r) => r.type == SqlResponseType.error)
          .first;
      
      // Send invalid getData command
      sqlManager.commandSink.add(SqlCommand(
        type: SqlCommandType.getData,
        data: {
          'table': 'nonexistent_table',
          'limit': 10,
          'offset': 0,
        },
      ));
      
      final response = await responseFuture.timeout(Duration(seconds: 2));
      
      expect(response.type, SqlResponseType.error);
      expect(response.data['error'], isNotNull);
    });
  });
}
