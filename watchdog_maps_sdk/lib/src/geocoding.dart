import 'dart:convert';
import 'api_client.dart';

class GeocodingService {
  final ApiClient _client;
  GeocodingService(this._client);

  Future<Map<String, dynamic>> geocode(String query) async {
    final resp = await _client.get('/geocode', query: {'q': query});
    if (resp.statusCode != 200) {
      throw Exception('Geocode failed: ${resp.body}');
    }
    return jsonDecode(resp.body) as Map<String, dynamic>;
  }

  Future<Map<String, dynamic>> reverseGeocode(double lat, double lon) async {
    final resp = await _client.get('/reverse', query: {'lat': lat.toString(), 'lon': lon.toString()});
    if (resp.statusCode != 200) {
      throw Exception('Reverse geocode failed: ${resp.body}');
    }
    return jsonDecode(resp.body) as Map<String, dynamic>;
  }
}
