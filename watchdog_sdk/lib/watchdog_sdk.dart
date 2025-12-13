library watchdog_sdk;

import 'dart:async';
import 'package:flutter/foundation.dart';
import 'package:watchdog_sdk/src/auth/auth_service.dart';
import 'package:watchdog_sdk/src/logs/log_engine.dart';
import 'package:watchdog_sdk/src/session/session_manager.dart';
import 'package:watchdog_sdk/src/transport/transport_service.dart';

export 'src/auth/auth_service.dart';
export 'src/logs/log_engine.dart';
export 'src/session/session_manager.dart';

class Watchdog {
  static final Watchdog _instance = Watchdog._internal();

  factory Watchdog() {
    return _instance;
  }

  Watchdog._internal();

  late final TransportService _transport;
  late final AuthService _auth;
  late final LogEngine _logEngine;
  late final SessionManager _sessionManager;

  bool _initialized = false;

  Future<void> initialize({
    required String apiKey,
    required String endpoint,
  }) async {
    if (_initialized) return;

    _transport = TransportService(baseUrl: endpoint, apiKey: apiKey);
    _auth = AuthService(_transport);
    _logEngine = LogEngine(_transport);
    _sessionManager = SessionManager(_transport, _logEngine);

    await _sessionManager.startSession();
    _initialized = true;
    debugPrint('Watchdog SDK initialized');
  }

  AuthService get auth => _auth;
  LogEngine get logs => _logEngine;
  SessionManager get session => _sessionManager;

  void dispose() {
    _sessionManager.stopSession();
    _logEngine.dispose();
  }
}
