package com.spectramonitor.services;

import jakarta.annotation.PostConstruct;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.io.*;
import java.nio.file.*;
import java.nio.file.attribute.FileTime;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.*;

@Service
public class LogRotationService {

    private final LogRotationProperties props;
    private final CompressionService compressionService;
    private final IndexBuilder indexBuilder;
    private final ScheduledExecutorService executor = Executors.newScheduledThreadPool(2);
    private final DateTimeFormatter DATE_FILENAME = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    public LogRotationService(LogRotationProperties props,
                              CompressionService compressionService,
                              IndexBuilder indexBuilder) {
        this.props = props;
        this.compressionService = compressionService;
        this.indexBuilder = indexBuilder;
    }

    @PostConstruct
    public void start() {
        // ensure directory exists
        try {
            Files.createDirectories(Paths.get(props.getDir()));
        } catch (IOException e) {
            throw new RuntimeException("Failed to create log dir: " + props.getDir(), e);
        }

        // schedule periodic size check (every 30s)
        executor.scheduleAtFixedRate(this::checkSizeAndRotate, 30, 30, TimeUnit.SECONDS);
    }

    /**
     * Rotate if file size exceeds threshold.
     * Called periodically by scheduled executor.
     */
    private void checkSizeAndRotate() {
        try {
            Path active = Paths.get(props.getDir(), props.getActiveFileName());
            if (!Files.exists(active)) return;
            long size = Files.size(active);
            if (size >= props.getRotateSizeBytes()) {
                rotateNow();
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    /**
     * Rotate on-demand. Safe to call from other components.
     */
    public synchronized void rotateNow() throws IOException {
        Path dir = Paths.get(props.getDir());
        Path active = dir.resolve(props.getActiveFileName());
        if (!Files.exists(active)) return;

        // generate dated filename
        String date = LocalDate.now().format(DATE_FILENAME);
        String rotatedName = date + ".log";
        Path rotated = dir.resolve(rotatedName);

        // if rotated exists, append a nano suffix to avoid overwrite
        if (Files.exists(rotated)) {
            rotated = dir.resolve(date + "-" + System.nanoTime() + ".log");
        }

        // atomic move active -> rotated
        Files.move(active, rotated, StandardCopyOption.ATOMIC_MOVE);

        // create a fresh active file (empty) for new writes
        Files.createFile(active);

        // build index and compress in background
//        executor.submit(() -> {
//            try {
//                indexBuilder.buildIndex(rotated, props.getIndexStepLines());
//                compressionService.compressAndRemoveOriginal(rotated.toFile());
//                cleanupOldFiles();
//            } catch (Exception ex) {
//                ex.printStackTrace();
//            }
//        });
    }

    /**
     * Rotate at midnight local time each day (just in case).
     */
    @Scheduled(cron = "0 0 0 * * *")
    public void rotateAtMidnight() {
        try {
            rotateNow();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    /**
     * Remove compressed files older than retentionDays.
     */
    private void cleanupOldFiles() {
        try {
            Path dir = Paths.get(props.getDir());
            Files.list(dir)
                    .filter(p -> p.getFileName().toString().endsWith(".gz"))
                    .forEach(p -> {
                        try {
                            FileTime ft = Files.getLastModifiedTime(p);
                            LocalDate fileDate = Instant.ofEpochMilli(ft.toMillis()).atZone(ZoneId.systemDefault()).toLocalDate();
                            if (fileDate.isBefore(LocalDate.now().minusDays(props.getRetentionDays()))) {
                                Files.deleteIfExists(p);
                            }
                        } catch (Exception ex) {
                            ex.printStackTrace();
                        }
                    });
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
