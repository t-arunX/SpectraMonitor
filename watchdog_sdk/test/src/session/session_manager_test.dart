import 'package:flutter_test/flutter_test.dart';
import 'package:watchdog_sdk/src/session/session_manager.dart';
import 'package:watchdog_sdk/src/logs/log_engine.dart';
import 'package:watchdog_sdk/src/transport/transport_service.dart';

class MockTransport extends TransportService {
  MockTransport() : super(baseUrl: '', apiKey: '');
}

class MockLogEngine extends LogEngine {
  MockLogEngine(TransportService transport) : super(transport);

  bool startLogged = false;

  @override
  void info(String message, [Map<String, dynamic>? metadata]) {
    if (message == 'Session started') startLogged = true;
  }
}

void main() {
  test('SessionManager generates session ID', () async {
    final transport = MockTransport();
    final logEngine = MockLogEngine(transport);
    final sessionManager = SessionManager(transport, logEngine);

    expect(sessionManager.sessionId, 'unknown');

    await sessionManager.startSession();

    expect(sessionManager.sessionId, isNot('unknown'));
    expect(logEngine.startLogged, true);
  });
}
