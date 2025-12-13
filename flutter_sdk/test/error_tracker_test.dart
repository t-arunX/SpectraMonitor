import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:spectra_monitor/src/analytics/analytics_config.dart';
import 'package:spectra_monitor/src/analytics/modules/error_tracker.dart';

// Since I cannot run this test in the current environment due to missing flutter sdk,
// this code is intended to be correct but unverified by execution.
// It uses standard flutter_test practices.

void main() {
  group('ErrorTracker', () {
    late ErrorTracker errorTracker;
    late AnalyticsConfig config;
    FlutterExceptionHandler? originalOnError;
    ErrorCallback? originalPlatformOnError;

    setUp(() {
      // Mock configuration
      config = AnalyticsConfig(
        appKey: 'test_key',
        enableErrors: true,
      );
      errorTracker = ErrorTracker(config);

      // Save current global handlers (which might be the test framework's handlers)
      originalOnError = FlutterError.onError;
      originalPlatformOnError = PlatformDispatcher.instance.onError;
    });

    tearDown(() {
      // Ensure we restore handlers if the test failed to do so
      if (FlutterError.onError != originalOnError) {
        FlutterError.onError = originalOnError;
      }
      if (PlatformDispatcher.instance.onError != originalPlatformOnError) {
        PlatformDispatcher.instance.onError = originalPlatformOnError;
      }
    });

    test('init overrides error handlers and dispose restores them', () {
      // 1. Verify initial state (just to be sure we have a reference)
      expect(FlutterError.onError, equals(originalOnError));
      expect(PlatformDispatcher.instance.onError, equals(originalPlatformOnError));

      // 2. Initialize ErrorTracker
      errorTracker.init();

      // 3. Verify handlers are overridden
      expect(FlutterError.onError, isNot(equals(originalOnError)));
      expect(PlatformDispatcher.instance.onError, isNot(equals(originalPlatformOnError)));

      // 4. Dispose ErrorTracker
      errorTracker.dispose();

      // 5. Verify handlers are restored
      expect(FlutterError.onError, equals(originalOnError));
      expect(PlatformDispatcher.instance.onError, equals(originalPlatformOnError));
    });

    test('init does nothing if enableErrors is false', () {
      final disabledConfig = AnalyticsConfig(
        appKey: 'test_key',
        enableErrors: false,
      );
      final disabledTracker = ErrorTracker(disabledConfig);

      disabledTracker.init();

      // Handlers should NOT be changed
      expect(FlutterError.onError, equals(originalOnError));
      expect(PlatformDispatcher.instance.onError, equals(originalPlatformOnError));

      disabledTracker.dispose();

      // Handlers should still be the same
      expect(FlutterError.onError, equals(originalOnError));
      expect(PlatformDispatcher.instance.onError, equals(originalPlatformOnError));
    });
  });
}
