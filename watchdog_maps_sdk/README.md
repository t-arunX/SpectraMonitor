# watchdog_maps_sdk

A production-ready Flutter SDK for the self-hosted **Watchdog Maps** backend.
This SDK provides a complete mapping solution including tiles, geocoding, routing, and search, with built-in caching and offline resilience.

## Features

- **WatchdogTileLayer**: Custom tile layer for `flutter_map` with automatic on-device caching of tiles.
- **WatchdogMapView**: Ready-to-use map widget composing tiles, markers, and routing.
- **GeocodingService**: Forward and reverse geocoding.
- **RoutingService**: Multi-mode routing (driving, walking, cycling) with turn-by-turn instructions.
- **AutocompleteSearch**: Debounced location search widget with suggestion overlay.
- **Offline Capable**: Tiles are cached to the temporary directory; persistent caching can be enabled by changing the directory logic.

## Usage

Add to `pubspec.yaml`:

```yaml
dependencies:
  watchdog_maps_sdk:
    path: /path/to/sdk # or git url
  flutter_map: ^6.0.0
  latlong2: ^0.9.0
```

### Basic Map

```dart
WatchdogMapView(
  baseUrl: 'http://your-backend-url:10080',
  initialCenter: LatLng(51.505, -0.09),
  initialZoom: 13,
)
```

### APIs

```dart
final client = ApiClient(baseUrl: 'http://localhost:10080');
final geo = GeocodingService(client);
final router = RoutingService(client);

// Geocode
final location = await geo.geocode('Berlin');

// Route
final route = await router.route(
  RouteMode.driving, 
  52.52, 13.40, // start
  52.51, 13.38  // end
);
print(route.distance);
```

## Example App

Check the `example/` folder.
Run it with:
```bash
cd example
flutter pub get
flutter run
```
Ensure your backend is running on port 10080 (or update `main.dart`).

## License
MIT
