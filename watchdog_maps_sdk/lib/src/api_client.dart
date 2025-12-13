import 'dart:convert';
import 'package:http/http.dart' as http;

class ApiClient {
  final String baseUrl;
  final String? apiKey;

  ApiClient({required this.baseUrl, this.apiKey});

  Uri _uri(String path, [Map<String, String>? queryParameters]) {
    final uri = Uri.parse(baseUrl).replace(path: path, queryParameters: queryParameters);
    return uri;
  }

  Future<http.Response> get(String path, {Map<String, String>? query}) async {
    final uri = _uri(path, query);
    final headers = <String, String>{
      'Accept': 'application/json',
    };
    if (apiKey != null) {
      headers['X-API-KEY'] = apiKey!;
    }
    return await http.get(uri, headers: headers);
  }

  Future<http.Response> post(String path,
      {Map<String, String>? query, Object? body}) async {
    final uri = _uri(path, query);
    final headers = <String, String>{
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
    if (apiKey != null) {
      headers['X-API-KEY'] = apiKey!;
    }
    return await http.post(uri, headers: headers, body: jsonEncode(body));
  }
}
