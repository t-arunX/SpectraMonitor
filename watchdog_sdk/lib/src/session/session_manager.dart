import 'package:uuid/uuid.dart';
import '../transport/transport_service.dart';
import '../logs/log_engine.dart';

class SessionManager {
  final TransportService _transport;
  final LogEngine _logEngine;
  String? _sessionId;
  DateTime? _startTime;

  SessionManager(this._transport, this._logEngine);

  String get sessionId => _sessionId ?? 'unknown';

  Future<void> startSession() async {
    _sessionId = const Uuid().v4();
    _startTime = DateTime.now();
    _logEngine.info('Session started', {'sessionId': _sessionId});

    // Notify backend
    // await _transport.post('/sessions/start', {'sessionId': _sessionId});
  }

  Future<void> stopSession() async {
    if (_sessionId == null) return;
    _logEngine.info('Session stopped', {'sessionId': _sessionId, 'duration': DateTime.now().difference(_startTime!).inSeconds});
    _sessionId = null;
  }
}
