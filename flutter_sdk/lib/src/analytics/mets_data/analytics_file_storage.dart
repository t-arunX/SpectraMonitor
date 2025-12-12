import 'dart:io';
import 'dart:convert';

class AnalyticsFileStorage {
  static final AnalyticsFileStorage instance = AnalyticsFileStorage._();
  AnalyticsFileStorage._();

  late File _logFile;
  late Directory _dir;

  bool initialized = false;

  /// Maximum local file size before rotation (5 MB default)
  int maxSizeBytes = 5 * 1024 * 1024;

  Future<void> init({String fileName = "analytics_events.json"}) async {
    if (initialized) return;

    // Recommended: use path_provider for production
    _dir = Directory.systemTemp; 
    _logFile = File("${_dir.path}/$fileName");

    if (!await _logFile.exists()) {
      await _logFile.create(recursive: true);
    }

    initialized = true;
  }

  Future<void> writeEvent(Map<String, dynamic> event) async {
    if (!initialized) return;

    // Rotate file if too large
    await _rotateIfNeeded();

    final sink = _logFile.openWrite(mode: FileMode.append);

    try {
      sink.writeln(jsonEncode(event));
    } catch (_) {
      // ignore encoding issues
    } finally {
      await sink.flush();
      await sink.close();
    }
  }

  Future<void> _rotateIfNeeded() async {
    final size = await _logFile.length();
    if (size < maxSizeBytes) return;

    final timestamp = DateTime.now().millisecondsSinceEpoch;
    final rotated = File("${_logFile.path}.$timestamp.bak");

    await _logFile.rename(rotated.path);
    await _logFile.create();
  }

  Future<List<Map<String, dynamic>>> readAllEvents() async {
    if (!initialized) return [];

    final lines = await _logFile.readAsLines();
    final results = <Map<String, dynamic>>[];

    for (final line in lines) {
      try {
        results.add(jsonDecode(line));
      } catch (_) {}
    }

    return results;
  }

  File get logFile => _logFile;
}
