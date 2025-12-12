import 'dart:async';
import 'package:mqtt_client/mqtt_client.dart';
import 'package:mqtt_client/mqtt_server_client.dart';
import '../../Utils/logger.dart';
import 'MqttConfigModel.dart';

class MqttService {
  static late final MqttConfig config;
  static late final MqttServerClient client;

  // static final topic = 'test/topic';

  static Future<void> init() async {
    config = await MqttConfig.load();

    final url = "ws://${config.host}";
    client = MqttServerClient(url, config.clientId);
    client.port = config.wsPort;

    client.useWebSocket = true;
    client.websocketProtocols = ['mqtt'];

    client.logging(on: config.logging);
    client.setProtocolV311();
    client.keepAlivePeriod = config.keepAliveSeconds;
    client.connectTimeoutPeriod = config.connectTimeoutMs;

    client.onConnected = () => logger.d("✔ ✔ ✔ ✔ MQTT Connected");
    client.onDisconnected = () => logger.d("✘ ✘ ✘ ✘ ✘ MQTT Disconnected");
    client.onSubscribed = (t) => logger.d("✔ Subscribed: $t");

    client.connectionMessage = MqttConnectMessage().withClientIdentifier(config.clientId).authenticateAs(config.username, config.password).startClean();

    logger.d("Connecting to MQTT: ws://${config.host}:${config.wsPort}");

    try {
      await client.connect();
    } catch (e) {
      logger.d("❌ MQTT connection error: $e");
      client.disconnect();
      return;
    }

    if (client.connectionStatus!.state != MqttConnectionState.connected) {
      logger.d("❌ Connection failed: ${client.connectionStatus}");
      client.disconnect();
      return;
    }

    logger.d("✔ MQTT Ready.");
  }

  static void subscribe(String topic) {
    client.subscribe(topic, MqttQos.atLeastOnce);
  }

  static void publish(String msg, {String? topic}) {
    try{
      topic ??= config.topics.first;
      final builder = MqttClientPayloadBuilder();
      builder.addString(msg);
      client.publishMessage(topic, MqttQos.atLeastOnce, builder.payload!);
    }catch(ex,stack) {
      // logger.e(ex);
    }
  }
}
