import 'package:flutter/foundation.dart';
import '../analytics_core.dart';
import '../analytics_interface.dart';
import '../analytics_config.dart';

class LogInterceptor implements IAnalyticsModule {
  final AnalyticsConfig config;
  LogInterceptor(this.config);

  late DebugPrintCallback originalPrint;

  @override
  void init() {
    if (!config.enableLogs) return;

    originalPrint = debugPrint;

    debugPrint = (String? message, {int? wrapWidth}) {
      final msg = message ?? '';
      AnalyticsCore.instance.enqueue("log", {"message": msg});
      originalPrint(message, wrapWidth: wrapWidth);
    };
  }

  @override
  void dispose() {
    debugPrint = originalPrint;
  }

  static void log(String level, String message, {Map<String, dynamic>? attrs}) {
    AnalyticsCore.instance.enqueue("log", {
      "level": level,
      "message": message,
      "attrs": attrs ?? {},
    });
  }
}
