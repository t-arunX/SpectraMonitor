class AnalyticsConfig {
  final bool enableLogs;
  final bool enableNetwork;
  final bool enableScreens;
  final bool enableTaps;
  final bool enableErrors;
  final bool enableNativeCrashes;

  // ADD THIS -->
  final bool resolveWidgetPath;

  final double samplingRate;
  final Map<String, double>? samplingByEvent;
  final int maxBodyBytes;
  final int batchSize;
  final Duration flushInterval;

  const AnalyticsConfig({
    this.enableLogs = true,
    this.enableNetwork = true,
    this.enableScreens = true,
    this.enableTaps = true,
    this.enableErrors = true,
    this.enableNativeCrashes = true,

    // DEFAULT VALUE -->
    this.resolveWidgetPath = false,

    this.samplingRate = 1.0,
    this.samplingByEvent,
    this.maxBodyBytes = 128 * 1024,
    this.batchSize = 20,
    this.flushInterval = const Duration(seconds: 10),
  });
}
