import 'dart:convert';
import 'api_client.dart';

enum RouteMode { driving, walking, cycling }

class RouteResult {
  final String polyline;
  final double distance; // meters
  final double duration; // seconds
  final List<String> instructions;

  RouteResult({
    required this.polyline,
    required this.distance,
    required this.duration,
    required this.instructions,
  });
}

class RoutingService {
  final ApiClient _client;
  RoutingService(this._client);

  Future<RouteResult> route(RouteMode mode, double startLat, double startLon, double endLat, double endLon) async {
    final resp = await _client.get('/route', query: {
      'start': '$startLat,$startLon',
      'end': '$endLat,$endLon',
      'mode': mode.name,
    });
    
    if (resp.statusCode != 200) {
      throw Exception('Routing failed: ${resp.body}');
    }
    
    final data = jsonDecode(resp.body) as Map<String, dynamic>;
    
    // Safety checks for casting
    final poly = data['polyline'] as String? ?? '';
    final dist = (data['distance'] as num?)?.toDouble() ?? 0.0;
    final dur = (data['duration'] as num?)?.toDouble() ?? 0.0;
    final instr = (data['instructions'] as List?)?.map((e) => e.toString()).toList() ?? [];

    return RouteResult(
      polyline: poly,
      distance: dist,
      duration: dur,
      instructions: instr,
    );
  }
}
