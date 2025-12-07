package com.spectramonitor.services;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "logs.rotation")
public class LogRotationProperties {
    /**
     * Directory where active log file and rotated files exist.
     * Default: logs
     */
    private String dir = "logs";

    /**
     * Active (current) log filename (open for append).
     * Example: active.log
     */
    private String activeFileName = "active.log";

    /**
     * When active file size exceeds this many bytes, rotate immediately.
     * Default: 100MB
     */
    private long rotateSizeBytes = 100L * 1024 * 1024;

    /**
     * Keep compressed files for this many days.
     */
    private int retentionDays = 90;

    /**
     * Index every N lines (tunable).
     */
    private int indexStepLines = 1000;

    public String getDir() { return dir; }
    public void setDir(String dir) { this.dir = dir; }
    public String getActiveFileName() { return activeFileName; }
    public void setActiveFileName(String activeFileName) { this.activeFileName = activeFileName; }
    public long getRotateSizeBytes() { return rotateSizeBytes; }
    public void setRotateSizeBytes(long rotateSizeBytes) { this.rotateSizeBytes = rotateSizeBytes; }
    public int getRetentionDays() { return retentionDays; }
    public void setRetentionDays(int retentionDays) { this.retentionDays = retentionDays; }
    public int getIndexStepLines() { return indexStepLines; }
    public void setIndexStepLines(int indexStepLines) { this.indexStepLines = indexStepLines; }
}
