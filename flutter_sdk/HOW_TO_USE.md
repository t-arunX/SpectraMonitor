# How to Use SpectraMonitor Flutter SDK

## 1. Installation

Add the package to your `pubspec.yaml`. Since it's a local package for now, use `path`:

```yaml
dependencies:
  spectra_monitor:
    path: ./path/to/flutter_sdk
```

## 2. Basic Usage

Wrap your root app widget with `AnalyticsLayer`:

```dart
import 'package:flutter/material.dart';
import 'package:spectra_monitor/spectra_monitor.dart';

void main() {
  runApp(MyApp());
}

class MyApp extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return AnalyticsLayer(
      endpoint: "https://your-api.com/v1/analytics/ingest",
      config: AnalyticsConfig(
        enableLogs: true,
        enableNetwork: true,
        enableScreens: true,
        enableTaps: true,
        enableErrors: true,
        enableNativeCrashes: true,
      ),
      child: MaterialApp(
        title: 'My App',
        home: HomeScreen(),
      ),
    );
  }
}
```

## 3. Features

- **Automatic Screen Tracking**: Detects route changes automatically.
- **Network Logging**: Auto-captures HTTP requests/responses (status, duration, body).
- **Console Logs**: Captures `debugPrint` and `print` (if intercepted) output.
- **Tap Tracking**: Visualizes user taps.
- **Error Tracking**: Catches Flutter and Dart errors.
- **Offline Queue**: Events are stored locally if offline and retried later.

## 4. Native Crash Reporting (Optional)

To enable native crash detection (Kotlin/Swift), ensure `MainActivity.kt` and `AppDelegate.swift` are configured as shown in your source files to forward exceptions to the Dart `MethodChannel`.
