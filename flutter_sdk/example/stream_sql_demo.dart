import 'dart:async';
import 'package:sqflite_common_ffi/sqflite_ffi.dart';
import '../lib/src/stream_sql_manager.dart';
import '../lib/src/i_sql_manager.dart';

/// Demonstration of StreamSqlManager simulating real-world usage
Future<void> main() async {
  print('=== StreamSqlManager Simulation Demo ===\n');
  
  // Initialize FFI
  sqfliteFfiInit();
  
  // Create in-memory database
  print('📦 Creating in-memory database...');
  final database = await databaseFactoryFfi.openDatabase(
    inMemoryDatabasePath,
    options: OpenDatabaseOptions(
      version: 1,
      onCreate: (db, version) async {
        print('✅ Database created\n');
        
        // Create tables    
        print('📋 Creating tables...');
        await db.execute('''
          CREATE TABLE users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
          )
        ''');
        
        await db.execute('''
          CREATE TABLE posts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            content TEXT,
            FOREIGN KEY (user_id) REFERENCES users (id)
          )
        ''');
        
        print('✅ Tables created\n');
        
        // Insert sample data
        print('📝 Inserting sample data...');
        await db.insert('users', {'name': 'Alice Johnson', 'email': 'alice@example.com'});
        await db.insert('users', {'name': 'Bob Smith', 'email': 'bob@example.com'});
        await db.insert('users', {'name': 'Charlie Brown', 'email': 'charlie@example.com'});
        
        await db.insert('posts', {'user_id': 1, 'title': 'First Post', 'content': 'Hello World!'});
        await db.insert('posts', {'user_id': 1, 'title': 'Second Post', 'content': 'Learning Flutter'});
        await db.insert('posts', {'user_id': 2, 'title': 'Bob\'s Post', 'content': 'SQL is awesome'});
        
        print('✅ Sample data inserted\n');
      },
    ),
  );
  
  // Create stream controllers
  final commandController = StreamController<SqlCommand>();
  final responseController = StreamController<SqlResponse>();
  
  // Create StreamSqlManager
  print('🔧 Initializing StreamSqlManager...');
  final sqlManager = StreamSqlManager(
    database: database,
    commandController: commandController,
    responseController: responseController,
  );
  
  // Listen to all responses
  int responseCount = 0;
  sqlManager.responseStream.listen((response) {
    responseCount++;
    print('\n📨 Response #$responseCount - Type: ${response.type}');
    print('   Data: ${_formatData(response.data)}');
  });
  
  // Initialize (will automatically send schema)
  sqlManager.initialize();
  print('✅ StreamSqlManager initialized (schema sent automatically)\n');
  
  await Future.delayed(Duration(milliseconds: 200));
  
  // Simulate server commands
  print('\n--- Simulating Server Commands ---\n');
  
  // Command 1: Get data from users table
  print('📤 Command 1: Get users data');
  sqlManager.commandSink.add(SqlCommand(
    type: SqlCommandType.getData,
    data: {'table': 'users', 'limit': 10, 'offset': 0},
  ));
  
  await Future.delayed(Duration(milliseconds: 200));
  
  // Command 2: Get data from posts table
  print('\n📤 Command 2: Get posts data');
  sqlManager.commandSink.add(SqlCommand(
    type: SqlCommandType.getData,
    data: {'table': 'posts', 'limit': 5, 'offset': 0},
  ));
  
  await Future.delayed(Duration(milliseconds: 200));
  
  // Command 3: Execute SELECT with JOIN
  print('\n📤 Command 3: Execute complex SELECT query');
  sqlManager.commandSink.add(SqlCommand(
    type: SqlCommandType.execute,
    data: {
      'query': '''
        SELECT users.name, posts.title, posts.content 
        FROM posts 
        JOIN users ON posts.user_id = users.id 
        WHERE users.name LIKE '%Alice%'
      ''',
    },
  ));
  
  await Future.delayed(Duration(milliseconds: 200));
  
  // Command 4: Execute INSERT
  print('\n📤 Command 4: Insert new user');
  sqlManager.commandSink.add(SqlCommand(
    type: SqlCommandType.execute,
    data: {
      'query': "INSERT INTO users (name, email) VALUES ('Diana Prince', 'diana@example.com')",
    },
  ));
  
  await Future.delayed(Duration(milliseconds: 200));
  
  // Command 5: Execute UPDATE
  print('\n📤 Command 5: Update user email');
  sqlManager.commandSink.add(SqlCommand(
    type: SqlCommandType.execute,
    data: {
      'query': "UPDATE users SET email = 'bob.smith@newdomain.com' WHERE name = 'Bob Smith'",
    },
  ));
  
  await Future.delayed(Duration(milliseconds: 200));
  
  // Command 6: Get schema again
  print('\n📤 Command 6: Request schema again');
  sqlManager.commandSink.add(SqlCommand(
    type: SqlCommandType.getSchema,
  ));
  
  await Future.delayed(Duration(milliseconds: 200));
  
  // Command 7: Test error handling
  print('\n📤 Command 7: Try to access non-existent table (error test)');
  sqlManager.commandSink.add(SqlCommand(
    type: SqlCommandType.getData,
    data: {'table': 'nonexistent_table', 'limit': 10, 'offset': 0},
  ));
  
  await Future.delayed(Duration(milliseconds: 300));
  
  // Cleanup
  print('\n\n--- Cleanup ---');
  print('🧹 Disposing StreamSqlManager...');
  sqlManager.dispose();
  await database.close();
  print('✅ Cleanup complete');
  
  print('\n=== Demo Complete ===');
  print('Total responses received: $responseCount');
}

String _formatData(Map<String, dynamic> data) {
  final buffer = StringBuffer();
  
  if (data.containsKey('tables')) {
    final tables = data['tables'] as List;
    buffer.write('\n   Tables found: ${tables.length}');
    for (var table in tables) {
      buffer.write('\n   - ${table['name']}');
    }
  } else if (data.containsKey('rows')) {
    final rows = data['rows'] as List;
    buffer.write('\n   Table: ${data['table']}');
    buffer.write('\n   Rows: ${rows.length}');
    if (rows.isNotEmpty) {
      buffer.write('\n   Sample: ${rows.first}');
    }
  } else if (data.containsKey('result')) {
    final result = data['result'];
    if (result is List) {
      buffer.write('\n   Query result: ${result.length} rows');
      if (result.isNotEmpty) {
        buffer.write('\n   First row: ${result.first}');
      }
    } else {
      buffer.write('\n   Result: $result');
    }
  } else if (data.containsKey('error')) {
    buffer.write('\n   ❌ Error: ${data['error']}');
  }
  
  return buffer.toString();
}
