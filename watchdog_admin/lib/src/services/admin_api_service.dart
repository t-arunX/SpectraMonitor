import 'dart:convert';
import 'package:http/http.dart' as http;

class AdminApiService {
  final String baseUrl;
  final String authToken;
  final bool useMock;

  AdminApiService({
    required this.baseUrl,
    required this.authToken,
    this.useMock = true,
  });

  Future<List<Map<String, dynamic>>> getUsers() async {
    if (useMock) {
      await Future.delayed(const Duration(seconds: 1));
      return List.generate(20, (index) => {
        'id': 'u$index',
        'email': 'user$index@example.com',
        'role': index == 0 ? 'admin' : 'user',
      });
    }

    final response = await http.get(Uri.parse('$baseUrl/admin/users'), headers: _headers);
    if (response.statusCode == 200) {
      return List<Map<String, dynamic>>.from(jsonDecode(response.body));
    }
    throw Exception('Failed to load users: ${response.statusCode}');
  }

  Future<List<Map<String, dynamic>>> getAuditLogs() async {
    if (useMock) {
      await Future.delayed(const Duration(seconds: 1));
      return List.generate(10, (index) => {
        'timestamp': DateTime.now().subtract(Duration(minutes: index * 10)).toString(),
        'action': 'LOGIN_SUCCESS',
        'actor': 'user$index@example.com',
        'details': 'IP: 192.168.1.$index',
      });
    }

    final response = await http.get(Uri.parse('$baseUrl/audit'), headers: _headers);
    if (response.statusCode == 200) {
      return List<Map<String, dynamic>>.from(jsonDecode(response.body)['data']);
    }
    throw Exception('Failed to load audit logs: ${response.statusCode}');
  }

  Map<String, String> get _headers => {
    'Authorization': 'Bearer $authToken',
    'Content-Type': 'application/json',
  };
}
