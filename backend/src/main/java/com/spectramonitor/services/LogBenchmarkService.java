package com.spectramonitor.services;

import org.springframework.stereotype.Service;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class LogBenchmarkService {

    /**
     * Simple benchmark reading and parsing lines from a given file.
     * Returns milliseconds taken and lines processed.
     */
    public BenchmarkResult runReadBenchmark(Path file, int sampleLines) throws IOException {
        if (!Files.exists(file)) throw new FileNotFoundException(file.toString());

        Instant start = Instant.now();
        AtomicLong lines = new AtomicLong();

        try (BufferedReader reader = Files.newBufferedReader(file, StandardCharsets.UTF_8)) {
            String line;
            while ((line = reader.readLine()) != null) {
                // simple parse: split by " | " and validate timestamp minimally
                int sep = line.indexOf(" | ");
                if (sep > 0) {
                    // light parse
                    String ts = line.substring(0, sep).trim();
                    // don't parse timestamp fully (costly) — just count
                }
                if (lines.incrementAndGet() >= sampleLines && sampleLines > 0) break;
            }
        }

        Instant end = Instant.now();
        long millis = Duration.between(start, end).toMillis();

        return new BenchmarkResult(lines.get(), millis, ((double) lines.get() / Math.max(1, millis)) * 1000.0);
    }

    public static class BenchmarkResult {
        public final long lines;
        public final long millis;
        public final double linesPerSecond;

        public BenchmarkResult(long lines, long millis, double linesPerSecond) {
            this.lines = lines;
            this.millis = millis;
            this.linesPerSecond = linesPerSecond;
        }
    }
}
