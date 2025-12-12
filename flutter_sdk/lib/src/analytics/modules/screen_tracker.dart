import 'package:flutter/widgets.dart';

import '../analytics_config.dart';
import '../analytics_core.dart';
import '../analytics_interface.dart';

class ScreenTracker implements IAnalyticsModule {
  static String currentRoute = ""; // <-- ADD THIS HERE

  final AnalyticsConfig config;

  late final NavigatorObserver observer;

  ScreenTracker(this.config);

  @override
  void dispose() {
    // TODO: implement dispose
  }

  NavigatorObserver getNavigatorObserver() => observer;

  @override
  void init() {
    observer = _ScreenObserver((screenName) {
      // THIS is where we set currentRoute and enqueue event
      ScreenTracker.currentRoute = screenName;
      AnalyticsCore.instance.enqueue(
        "screen_view",
        {"screen": screenName},
      );
    });
  }
}

class _ScreenObserver extends NavigatorObserver {
  final void Function(String) onScreen;

  _ScreenObserver(this.onScreen);

  @override
  void didPop(Route route, Route? previousRoute) {
    final name = previousRoute?.settings.name ?? previousRoute?.runtimeType.toString() ?? "";
    if (name.isNotEmpty) onScreen(name);
    super.didPop(route, previousRoute);
  }

  @override
  void didPush(Route route, Route? previousRoute) {
    final name = route.settings.name ?? route.runtimeType.toString();
    onScreen(name);
    super.didPush(route, previousRoute);
  }

  @override
  void didReplace({Route? newRoute, Route? oldRoute}) {
    final name = newRoute?.settings.name ?? newRoute?.runtimeType.toString() ?? "";
    if (name.isNotEmpty) onScreen(name);
    super.didReplace(newRoute: newRoute, oldRoute: oldRoute);
  }
}
