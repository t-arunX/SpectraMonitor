import 'package:flutter/services.dart';
import '../analytics_core.dart';
import '../analytics_interface.dart';
import '../analytics_config.dart';

class NativeBridge implements IAnalyticsModule {
  static const MethodChannel _channel =
      MethodChannel("com.watchdog.analytics/native_crash");

  final AnalyticsConfig config;
  NativeBridge(this.config);

  @override
  void init() {
    if (!config.enableNativeCrashes) return;

    _channel.setMethodCallHandler((call) async {
      if (call.method == "nativeCrash") {
        final Map data = call.arguments;
        AnalyticsCore.instance.enqueue("native_crash", {
          "message": data["message"],
          "stack": data["stack"],
        });
      }
    });
  }

  @override
  void dispose() {
    // TODO: implement dispose
  }
}
