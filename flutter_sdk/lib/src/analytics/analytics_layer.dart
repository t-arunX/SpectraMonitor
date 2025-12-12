import 'package:flutter/material.dart';

import 'analytics_core.dart';
import 'analytics_config.dart';
import 'analytics_interface.dart';

import 'mets_data/analytics_file_storage.dart' show AnalyticsFileStorage;
import 'modules/log_interceptor.dart';
import 'modules/network_interceptor.dart';
import 'modules/error_tracker.dart';
import 'modules/screen_tracker.dart';
import 'modules/tap_tracker.dart';
import 'modules/native_bridge.dart';

class AnalyticsLayer extends StatefulWidget {
  final Widget child;
  final String endpoint;
  final AnalyticsConfig config;

  const AnalyticsLayer({
    super.key,
    required this.child,
    required this.endpoint,
    required this.config,
  });

  @override
  State<AnalyticsLayer> createState() => _AnalyticsLayerState();
}

class _AnalyticsLayerState extends State<AnalyticsLayer> {
  final List<IAnalyticsModule> modules = [];
  ScreenTracker? screenTracker;
  TapTracker? tapTracker;

  @override
  void initState() {
    super.initState();
    AnalyticsFileStorage.instance.init().then((_) {
      AnalyticsCore.instance.init(
        endpointUrl: widget.endpoint,
        batch: widget.config.batchSize,
        interval: widget.config.flushInterval,
      );

    // attach modules
    if (widget.config.enableLogs) modules.add(LogInterceptor(widget.config));
    if (widget.config.enableNetwork) modules.add(NetworkInterceptor(widget.config));
    if (widget.config.enableErrors) modules.add(ErrorTracker(widget.config));
    if (widget.config.enableNativeCrashes) modules.add(NativeBridge(widget.config));

    if (widget.config.enableScreens) {
      screenTracker = ScreenTracker(widget.config);
      modules.add(screenTracker!);
    }

    if (widget.config.enableTaps) {
      tapTracker = TapTracker(widget.config);
      modules.add(tapTracker!);
    }

    for (final m in modules) m.init();
    });
  } 

  @override
  Widget build(BuildContext context) {
    Widget tree = widget.child;

    // wrap tap tracker
    if (tapTracker != null) {
      tree = tapTracker!.wrapWithLayer(tree);
    }

    // attach screen observer
    if (screenTracker != null) {
      return tree;
    }

    return tree;
  }

  @override
  void dispose() {
    for (final m in modules) m.dispose();
    super.dispose();
  }
}
