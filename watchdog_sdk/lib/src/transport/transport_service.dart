import 'dart:convert';
import 'package:http/http.dart' as http;

class TransportService {
  final String baseUrl;
  final String apiKey;
  String? _authToken;

  TransportService({required this.baseUrl, required this.apiKey});

  void setAuthToken(String token) {
    _authToken = token;
  }

  Future<dynamic> post(String path, Map<String, dynamic> body) async {
    final response = await http.post(
      Uri.parse('$baseUrl$path'),
      headers: _headers,
      body: jsonEncode(body),
    );
    return _handleResponse(response);
  }

  Future<dynamic> get(String path, {Map<String, String>? queryParams}) async {
    final uri = Uri.parse('$baseUrl$path').replace(queryParameters: queryParams);
    final response = await http.get(uri, headers: _headers);
    return _handleResponse(response);
  }

  Map<String, String> get _headers {
    return {
      'Content-Type': 'application/json',
      'Authorization': _authToken != null ? 'Bearer $_authToken' : 'ApiKey $apiKey',
    };
  }

  dynamic _handleResponse(http.Response response) {
    if (response.statusCode >= 200 && response.statusCode < 300) {
      if (response.body.isEmpty) return null;
      return jsonDecode(response.body);
    } else {
      throw Exception('Request failed: ${response.statusCode} - ${response.body}');
    }
  }
}
