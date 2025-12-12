import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import '../analytics_core.dart';
import '../analytics_interface.dart';
import '../analytics_config.dart';

class ErrorTracker implements IAnalyticsModule {
  final AnalyticsConfig config;
  ErrorTracker(this.config);

  @override
  void init() {
    if (!config.enableErrors) return;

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

    // Dart uncaught top-level errors
    PlatformDispatcher.instance.onError = (error, stack) {
      AnalyticsCore.instance.enqueue("dart_uncaught_error", {
        "exception": error.toString(),
        "stack": stack.toString(),
      });
      return true; // prevent double logging
    };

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
    // TODO: implement dispose
  }
}
