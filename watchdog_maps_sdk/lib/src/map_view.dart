import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:latlong2/latlong.dart';
import 'tile_layer.dart';

class WatchdogMapView extends StatelessWidget {
  final String baseUrl;
  final String? apiKey;
  final List<Marker> markers;
  final List<Polyline> polylines;
  final double minZoom;
  final double maxZoom;
  final LatLng? initialCenter;
  final double initialZoom;

  const WatchdogMapView({
    Key? key,
    required this.baseUrl,
    this.apiKey,
    this.markers = const [],
    this.polylines = const [],
    this.minZoom = 0,
    this.maxZoom = 18,
    this.initialCenter,
    this.initialZoom = 13.0,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return FlutterMap(
      options: MapOptions(
        initialCenter: initialCenter ?? const LatLng(51.5, -0.09), // Default to London
        initialZoom: initialZoom,
        minZoom: minZoom,
        maxZoom: maxZoom,
      ),
      children: [
        WatchdogTileLayer(
          baseUrl: baseUrl, 
          apiKey: apiKey,
          minZoom: minZoom,
          maxZoom: maxZoom,
        ),
        if (polylines.isNotEmpty) 
          PolylineLayer(polylines: polylines),
        if (markers.isNotEmpty) 
          MarkerLayer(markers: markers),
      ],
    );
  }
}
