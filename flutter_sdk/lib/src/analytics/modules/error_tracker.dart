import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import '../analytics_core.dart';
import '../analytics_interface.dart';
import '../analytics_config.dart';

class ErrorTracker implements IAnalyticsModule {
  final AnalyticsConfig config;
  ErrorTracker(this.config);

  FlutterExceptionHandler? _originalFlutterOnError;
  ErrorCallback? _originalPlatformOnError;
  bool _initialized = false;

  @override
  void init() {
    if (!config.enableErrors) return;

    _originalFlutterOnError = FlutterError.onError;
    // Flutter Framework errors
    FlutterError.onError = (details) {
      AnalyticsCore.instance.enqueue("flutter_error", {
        "exception": details.exceptionAsString(),
        "stack": details.stack?.toString(),
        "library": details.library,
        "context": details.context?.toDescription(),
      });

      FlutterError.presentError(details);
    };

    _originalPlatformOnError = PlatformDispatcher.instance.onError;
    // Dart uncaught top-level errors
    PlatformDispatcher.instance.onError = (error, stack) {
      AnalyticsCore.instance.enqueue("dart_uncaught_error", {
        "exception": error.toString(),
        "stack": stack.toString(),
      });
      return true; // prevent double logging
    };

    _initialized = true;

    // Zone errors (best-effort)
    runZonedGuarded(() {}, (error, stack) {
      AnalyticsCore.instance.enqueue("zone_error", {
        "exception": error.toString(),
        "stack": stack.toString(),
      });
    });
  }

  @override
  void dispose() {
    if (!_initialized) return;

    FlutterError.onError = _originalFlutterOnError;
    PlatformDispatcher.instance.onError = _originalPlatformOnError;
    _initialized = false;
  }
}
