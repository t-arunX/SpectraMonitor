import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:math';
import 'package:http/http.dart' as http;
import './analytics_config.dart';


import 'mets_data/analytics_file_storage.dart' show AnalyticsFileStorage;

class AnalyticsCore {
  static final AnalyticsCore instance = AnalyticsCore._internal();
  AnalyticsCore._internal();

  late File _queueFile;
  final List<Map<String, dynamic>> _queue = [];
  late String endpoint;

  int batchSize = 25;
  late Duration flushInterval;
  bool _flushing = false;
  bool initialized = false;

  Future<void> init({
    required String endpointUrl,
    required int batch,
    required Duration interval,
  }) async {
    endpoint = endpointUrl;
    batchSize = batch;
    flushInterval = interval;
    _globalSampling =  1.0 /*?? config.samplingRate*/;
    // _perEventSampling = /*config.samplingByEvent*/;


    final dir = Directory.systemTemp; // replace with path_provider in production
    _queueFile = File('${dir.path}/analytics_queue.json');

    if (!await _queueFile.exists()) {
      await _queueFile.create(recursive: true);
      await _queueFile.writeAsString(jsonEncode([]));
    }

    await _loadQueue();
    initialized = true;

    // periodic flushing
    Stream.periodic(flushInterval).listen((_) => flush());
  }

  Map<String, dynamic> makeEvent(String type, Map<String, dynamic> data, {String? userId}) {
    return {
      "id": "${DateTime.now().microsecondsSinceEpoch}",
      "type": type,
      "timestamp": DateTime.now().toUtc().toIso8601String(),
      "userId": userId,
      "data": data,
    };
  }

// Add at top of class
  final StreamController<Map<String, dynamic>> _eventsController =
  StreamController<Map<String, dynamic>>.broadcast();
  Stream<Map<String, dynamic>> get eventsStream => _eventsController.stream;

  late double _globalSampling;
  Map<String, double> _perEventSampling = {};

// Add this method
  bool _shouldSample(String type, {String? userId}) {
    // FIX → if not initialized, do NOT sample
    if (!initialized) return true;

    final rate = _perEventSampling != null && _perEventSampling!.containsKey(type)
        ? _perEventSampling![type]!.clamp(0.0, 1.0)
        : _globalSampling;

    if (rate >= 1.0) return true;
    if (rate <= 0.0) return false;

    if (userId != null && userId.isNotEmpty) {
      final hash = userId.runes.fold<int>(0, (p, c) => (p * 31 + c) & 0x7fffffff);
      final v = (hash % 100) / 100.0;
      return v < rate;
    }

    return Random().nextDouble() < rate;
  }



  void enqueue(
      String type,
      Map<String, dynamic> data, {
        String? userId,
      }) {
    if (!_shouldSample(type, userId: userId)) return;

    final event = makeEvent(type, data, userId: userId);

    // FILE LOG
    AnalyticsFileStorage.instance.writeEvent(event);

    _queue.add(event);
    _persist();

    _eventsController.add(event);

    if (_queue.length >= batchSize) flush();
  }


  Future<void> flush() async {
    if (_flushing || !initialized || _queue.isEmpty) return;
    _flushing = true;

    final batch = _queue.take(batchSize).toList();
    int attempt = 0;

    while (attempt < 8) {
      attempt++;
      try {
        final res = await http.post(
          Uri.parse(endpoint),
          headers: {"Content-Type": "application/json"},
          body: jsonEncode({"events": batch}),
        );

        if (res.statusCode >= 200 && res.statusCode < 300) {
          // remove sent
          final ids = batch.map((e) => e["id"]).toSet();
          _queue.removeWhere((e) => ids.contains(e["id"]));
          await _persist();
          break;
        }
      } catch (_) {}

      // backoff
      await Future.delayed(Duration(milliseconds: 300 * pow(2, attempt).toInt()));
    }

    _flushing = false;
  }

  Future<void> _persist() async {
    await _queueFile.writeAsString(jsonEncode(_queue));
  }

  Future<void> _loadQueue() async {
    try {
      final raw = await _queueFile.readAsString();
      final list = jsonDecode(raw) as List<dynamic>;
      _queue.clear();
      for (var e in list) _queue.add(Map<String, dynamic>.from(e));
    } catch (_) {
      _queue.clear();
    }
  }
}
