import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';
import 'package:spectra_monitor/src/analytics/modules/screen_tracker.dart';
import 'package:spectra_monitor/src/analytics/modules/session_manager.dart';
import '../analytics_core.dart';
import '../analytics_interface.dart';
import '../analytics_config.dart';

class TapTracker implements IAnalyticsModule {
  final AnalyticsConfig config;

  static TapTracker? instance;  
  TapTracker(this.config) {
    instance = this;
  }

  @override
  void init() {
    // no global setup needed
  }

  Widget wrapWithLayer(Widget child) {
    if (!config.enableTaps) return child;

    DateTime? downTime;

    return Listener(
      behavior: HitTestBehavior.translucent,

      onPointerDown: (event) {
        downTime = DateTime.now();
      },

      onPointerUp: (event) {
        final upTime = DateTime.now();
        final durationMs =
        downTime != null ? upTime.difference(downTime!).inMilliseconds : null;

        final globalPos = event.position;

        final widgetInfo = config.resolveWidgetPath
            ? _resolveWidgetPathAt(globalPos)
            : null;

        AnalyticsCore.instance.enqueue(
          "tap",
          {
            "global_x": globalPos.dx,
            "global_y": globalPos.dy,
            "tap_duration_ms": durationMs,
            "device_kind": event.kind.toString(),

            "widget_path": widgetInfo?["path"],
            "widget_type": widgetInfo?["type"],
            "widget_text": widgetInfo?["text"],
            "hit_render_object": widgetInfo?["renderObject"],

            "route": ScreenTracker.currentRoute,
            "timestamp": upTime.toUtc().toIso8601String(),

            "sessionId": SessionManager.instance.sessionId,
            "userId": SessionManager.instance.userId,
          },
          userId: SessionManager.instance.userId,
        );
      },

      child: child,
    );
  }

  Map<String, dynamic>? _resolveWidgetPathAt(Offset globalPos) {
    try {
      final hit = HitTestResult();
      WidgetsBinding.instance.hitTest(hit, globalPos);

      final names = <String>[];
      String? widgetText;
      String? widgetType;
      String? renderObj;

      for (final entry in hit.path) {
        final target = entry.target;
        renderObj ??= target.runtimeType.toString();

        try {
          final creator = (target as dynamic).debugCreator;
          if (creator != null) {
            final element = creator.element as Element;
            final widget = element.widget;

            widgetType ??= widget.runtimeType.toString();

            if (widget is Text) widgetText = widget.data;

            names.add(widget.runtimeType.toString());
          }
        } catch (_) {
          names.add(target.runtimeType.toString());
        }
      }

      return {
        "path": names.reversed.join(" > "),
        "type": widgetType,
        "text": widgetText,
        "renderObject": renderObj,
      };
    } catch (_) {
      return null;
    }
  }

  @override
  void dispose() {
    if (instance == this) {
      instance = null;
    }
  }
}
