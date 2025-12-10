import 'package:sqflite/sqflite.dart';
import 'package:socket_io_client/socket_io_client.dart' as IO;

/// Interface for SQL Manager implementations
/// Defines the contract for managing SQL operations via server signals
abstract class ISqlManager {
  /// Initialize the SQL manager with socket listeners
  void initialize();
  
  /// Dispose and clean up resources
  void dispose();
  
  /// Get the database instance
  Future<Database> get database;
  
  /// Handle schema retrieval request
  Future<void> handleGetSchema();
  
  /// Handle data retrieval request for a specific table
  /// [data] should contain 'table', 'limit', and 'offset' parameters
  Future<void> handleGetData(dynamic data);
  
  /// Handle SQL execution request
  /// [data] should contain 'query' parameter
  Future<void> handleExecute(dynamic data);
}
