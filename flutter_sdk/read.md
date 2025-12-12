project structure

lib/
 └─ analytics/
     ├─ analytics_core.dart               # queue, batch, sending, event dispatcher
     ├─ analytics_config.dart             # feature flags
     ├─ analytics_interface.dart          # IAnalyticsModule interface
     │
     ├─ modules/
     │    ├─ log_interceptor.dart         # logs capture
     │    ├─ network_interceptor.dart     # HTTP instrumentation
     │    ├─ screen_tracker.dart          # auto screen tracking (NavigatorObserver)
     │    ├─ tap_tracker.dart             # gesture capture
     │    ├─ error_tracker.dart           # Flutter & Dart error capture
     │    └─ native_bridge.dart           # native crash forwarding
     │
     └─ analytics_layer.dart              # entry point widget (wraps your app)
