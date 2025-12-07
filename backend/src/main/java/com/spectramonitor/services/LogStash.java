package com.spectramonitor.services;

import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.eclipse.paho.client.mqttv3.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.BufferedWriter;
import java.io.File;
import java.io.FileWriter;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Set;
import java.util.concurrent.*;
import java.util.stream.Stream;

@Component
@RequiredArgsConstructor
public class LogStash {

    @Value("${mqtt.topic}")
    private String LOG_TOPIC;

    private final IMqttClient mqttClient;

    private final Set<String> knownTopics = ConcurrentHashMap.newKeySet();

    // Thread-safe log buffer
    private final BlockingQueue<String> logQueue = new LinkedBlockingQueue<>();

    // Background writer executor
    private final ScheduledExecutorService scheduler = Executors.newSingleThreadScheduledExecutor();

    @PostConstruct
    public void init() throws Exception {
        System.out.println("LogStash initialized. Subscribing to logs…");
        subscribeToLogs();
        startFileDumpScheduler();
    }

    @PostConstruct
    public void startTopicListener() throws Exception {

        mqttClient.subscribe("#", (topic, msg) -> {
            if (knownTopics.add(topic)) {
                System.out.println("🔥 NEW TOPIC DISCOVERED → " + topic);
            }
        });

        System.out.println("Listening for NEW topics...");
    }


    // -----------------------------------------------------------
    // 1️⃣ Subscribe to MQTT log topic and push logs into queue
    // -----------------------------------------------------------
    public void subscribeToLogs() throws MqttException {

        mqttClient.subscribe(LOG_TOPIC, (topic, msg) -> {
            String payload = new String(msg.getPayload());

            // Add timestamp wrapper
            String formatted = LocalDateTime.now() + " | " + payload;

            logQueue.add(formatted);
        });

        System.out.println("Subscribed to: " + LOG_TOPIC);
    }

    // -----------------------------------------------------------
    // 2️⃣ Scheduled job to flush queued logs to /logs/YYYY-MM-DD.log
    // -----------------------------------------------------------
    private void startFileDumpScheduler() {
        scheduler.scheduleAtFixedRate(() -> {
            try {
                dumpToFile();
            } catch (Exception e) {
                System.err.println("Error writing logs: " + e.getMessage());
            }
        }, 3, 3, TimeUnit.SECONDS);
    }

    // -----------------------------------------------------------
    // 3️⃣ Write all queued logs into a daily file
    // -----------------------------------------------------------
    public void dumpToFile() throws Exception {
        if (logQueue.isEmpty()) return;

        LocalDate today = LocalDate.now();
        String dirPath = "logs";
        File dir = new File(dirPath);
        if (!dir.exists()) dir.mkdirs();

        String filePath = dirPath + "/" + today + ".log";
        File logFile = new File(filePath);

        try (BufferedWriter writer = new BufferedWriter(new FileWriter(logFile, true))) {
            String entry;
            while ((entry = logQueue.poll()) != null) {
                writer.write(entry);
                writer.newLine();
            }
        }

        System.out.println("Logs written → " + filePath);
    }

    // -----------------------------------------------------------
    // 4️⃣ API/Websocket can read last logs from the queue
    // -----------------------------------------------------------
    public Stream<String> getLastNLogs(int n) {
        return logQueue.stream().skip(Math.max(0, logQueue.size() - n));
    }

    // -----------------------------------------------------------
    // 5️⃣ Real-time streaming (future feature)
    // -----------------------------------------------------------
    public Stream<String> logListener() {
        return logQueue.stream(); // Not reactive, but OK for now
    }
}
