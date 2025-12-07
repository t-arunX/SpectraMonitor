package com.spectramonitor.config;

import lombok.Getter;
import org.eclipse.paho.client.mqttv3.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.UUID;

@Configuration
public class MqttConfig {

    @Value("${mqtt.host}")
    private String host;

    @Value("${mqtt.username}")
    private String username;

    @Value("${mqtt.password}")
    private String password;

    @Value("${mqtt.topic}")
    private String topic;

    @Value("${mqtt.timeout}")
    private int timeout;


    private final String clientId = "spectra-" + UUID.randomUUID();

    public IMqttClient client;

    @Bean
    public IMqttClient mqttClient() {
        try {
            client = new MqttClient(host, clientId);

            MqttConnectOptions options = new MqttConnectOptions();
            options.setAutomaticReconnect(true);
            options.setCleanSession(true);
            options.setConnectionTimeout(10);
            options.setKeepAliveInterval(Integer.MAX_VALUE);
            options.setUserName(username);
            options.setPassword(password.toCharArray());

            System.out.println("Connecting to MQTT broker: " + host);
            client.connect(options);
            System.out.println("MQTT connected → clientId=" + clientId);
            return client;

        } catch (MqttException e) {
            throw new RuntimeException("Failed to initialize MQTT client", e);
        }
    }

    public void subscribe() throws MqttException {
        if (client.isConnected()) {
            client.subscribe("test/topic", (topic, message) -> {
                String payload = new String(message.getPayload());
                System.out.println("📩 Received on " + topic + ": " + payload);
            });
        } else {
            System.out.println("not connected");
        }
    }

    public void publish(String topic, String payload) {
        try {
            if (!client.isConnected()) {
                System.out.println("MQTT reconnected!");
                client.connect();
            }

            MqttMessage message = new MqttMessage(payload.getBytes());
            message.setQos(1);

            client.publish(topic, message);

        } catch (MqttException e) {
            throw new RuntimeException("Failed to publish MQTT message", e);
        }
    }

    public void disconnect() {
        try {
            if (client != null && client.isConnected()) {
                client.disconnect();
                System.out.println("MQTT client disconnected.");
            }
        } catch (MqttException e) {
            throw new RuntimeException("Failed to disconnect MQTT", e);
        }
    }

}
