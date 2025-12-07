package com.spectramonitor.services;

import org.springframework.stereotype.Service;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * Builds a precise .idx file for a .log file.
 * Format: <ISO_DATE_TIME>|<byteOffset>\n
 */
@Service
public class IndexBuilder {

    private static final DateTimeFormatter DATETIME_FORMAT = DateTimeFormatter.ISO_DATE_TIME;

    public void buildIndex(File logFile, int stepLines) throws IOException {
        if (logFile == null || !logFile.exists()) return;

        Path logPath = logFile.toPath();
        Path idxPath = Paths.get(logPath.toString() + ".idx");

        try (RandomAccessFile raf = new RandomAccessFile(logFile, "r");
             BufferedWriter writer = Files.newBufferedWriter(idxPath, StandardCharsets.UTF_8, StandardOpenOption.CREATE, StandardOpenOption.TRUNCATE_EXISTING)) {

            long pointer;
            String line;
            long lineNo = 0;
            while ((pointer = raf.getFilePointer()) >= 0 && (line = raf.readLine()) != null) {
                // RAF.readLine reads ISO-8859-1, convert properly
                String utf8Line = new String(line.getBytes(StandardCharsets.ISO_8859_1), StandardCharsets.UTF_8);
                if (lineNo % stepLines == 0) {
                    int sep = utf8Line.indexOf(" | ");
                    if (sep > 0) {
                        String tsStr = utf8Line.substring(0, sep).trim();
                        try {
                            // validate timestamp parse
                            LocalDateTime.parse(tsStr, DATETIME_FORMAT);
                            writer.write(tsStr + "|" + pointer);
                            writer.newLine();
                        } catch (Exception e) {
                            // skip invalid timestamp lines
                        }
                    }
                }
                lineNo++;
            }
        }
    }
}
