

import 'package:flutter/material.dart' show runApp;
import 'package:spectra_monitor/spectra_monitor.dart' show AnalyticsLayer;
import 'package:spectra_monitor/src/analytics/analytics_config.dart' show AnalyticsConfig;

import 'my_app.dart';

void main() {
  runApp(
    AnalyticsLayer(
      endpoint: "https://your-server.com/analytics",
      config: const AnalyticsConfig(
        enableLogs: true,
        enableNetwork: true,
        enableErrors: true,
        enableScreens: true,
        enableTaps: true,
        enableNativeCrashes: true,
        maxBodyBytes: 50 * 1024,
        batchSize: 20,
      ),
      child: MyApp(),
    ),
  );
}
