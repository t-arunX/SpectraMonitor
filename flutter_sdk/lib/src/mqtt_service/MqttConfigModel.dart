import 'dart:convert';
import 'package:flutter/services.dart';

class MqttConfig {
  late final String clientId;
  late final String username;
  late final String password;

  late final String host;
  late final int wsPort;
  late final String wsPath;

  late final int keepAliveSeconds;
  late final int connectTimeoutMs;
  late final bool cleanSession;
  late final bool autoReconnect;
  late final bool logging;

  late final List<String> topics;

  static Future<MqttConfig> load() async {
    final jsonStr = await rootBundle.loadString('assets/mqtt/config.json');
    final data = jsonDecode(jsonStr)['mqtt'];

    final config = MqttConfig();

    config.clientId = data['clientId'];
    config.username = data['username'];
    config.password = data['password'];

    // Determine platform-specific host
    if (true /* emulator detection can be added */ ) {
      config.host = data['ws']['hostAndroidEmulator'];
    }

    config.wsPort = data['ws']['port'];
    config.wsPath = data['ws']['path'];

    config.keepAliveSeconds = data['flags']['keepAliveSeconds'];
    config.connectTimeoutMs = data['flags']['connectTimeoutMs'];
    config.cleanSession = data['flags']['cleanSession'];
    config.autoReconnect = data['flags']['autoReconnect'];
    config.logging = data['flags']['logging'];

    config.topics = (data['topics'] as List<dynamic>).cast<String>();

    return config;
  }
}
