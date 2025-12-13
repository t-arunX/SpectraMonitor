import 'package:flutter/material.dart';
import 'package:watchdog_maps_sdk/watchdog_maps_sdk.dart';
import 'package:latlong2/latlong.dart';
import 'package:flutter_map/flutter_map.dart'; // Needed for Marker/Polyline classes

void main() => runApp(const WatchdogExampleApp());

class WatchdogExampleApp extends StatelessWidget {
  const WatchdogExampleApp({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    // 10.0.2.2 for Android emulator, localhost for iOS simulator/web
    // Since we mapped backend to 10080
    // Try to auto-detect or just default to localhost for desktop/simulators
    const baseUrl = 'http://localhost:10080';

    return MaterialApp(
      title: 'Watchdog Maps Demo',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.teal),
        useMaterial3: true,
      ),
      home: const WatchdogDemoPage(baseUrl: baseUrl),
    );
  }
}

class WatchdogDemoPage extends StatefulWidget {
  final String baseUrl;
  const WatchdogDemoPage({Key? key, required this.baseUrl}) : super(key: key);

  @override
  State<WatchdogDemoPage> createState() => _WatchdogDemoPageState();
}

class _WatchdogDemoPageState extends State<WatchdogDemoPage> {
  late final ApiClient _client;
  late final RoutingService _routingService;
  
  final List<Marker> _markers = [];
  final List<Polyline> _polylines = [];
  LatLng _center = const LatLng(51.5, -0.09); // Default
  double _zoom = 13.0;

  @override
  void initState() {
    super.initState();
    _client = ApiClient(baseUrl: widget.baseUrl);
    _routingService = RoutingService(_client);
  }

  void _onLocationSelected(Map<String, dynamic> location) async {
    final lat = (location['lat'] as num).toDouble();
    final lon = (location['lon'] as num).toDouble();
    final pt = LatLng(lat, lon);

    setState(() {
      _center = pt;
      _zoom = 15.0;
      _markers.clear();
      _markers.add(
        Marker(
          point: pt,
          width: 40,
          height: 40,
          child: const Icon(Icons.location_on, color: Colors.red, size: 40),
        ),
      );
    });

    // Try routing from a fake start point to this destination
    try {
      final start = LatLng(lat - 0.01, lon - 0.01); // slightly offset
      final result = await _routingService.route(RouteMode.driving, start.latitude, start.longitude, lat, lon);
      
      // Decode polyline (this is simplified, assuming backend returns list of points or encoded string)
      // Since our stub returns a string "encoded_polyline_string", we can't realy direct decode unless it's valid format.
      // But typically we'd use 'google_polyline_algorithm' package or similar.
      // For this demo, let's just make a straight line if decoding fails or isn't implemented.
      
      setState(() {
        _polylines.clear();
        _polylines.add(Polyline(
          points: [start, pt],
          strokeWidth: 4.0,
          color: Colors.blue,
        ));
      });
      
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Route found: ${result.distance}m, ${result.duration}s')),
      );
    } catch (e) {
      // Ignore routing errors for demo if stub fails or isn't running
      print('Routing error: $e');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Stack(
        children: [
          // The Map
          Positioned.fill(
            child: WatchdogMapView(
              baseUrl: widget.baseUrl,
              markers: _markers,
              polylines: _polylines,
              initialCenter: _center,
              initialZoom: _zoom,
            ),
          ),
          
          // Search overlay
          Positioned(
            top: 50,
            left: 16,
            right: 16,
            child: AutocompleteSearch(
              client: _client,
              onSelected: _onLocationSelected,
            ),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () {
          setState(() {
            _markers.clear();
            _polylines.clear();
          });
        },
        child: const Icon(Icons.clear),
      ),
    );
  }
}
