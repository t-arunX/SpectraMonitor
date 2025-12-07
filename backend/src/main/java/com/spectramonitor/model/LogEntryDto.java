package com.spectramonitor.model;

import java.time.LocalDateTime;

public record LogEntryDto(LocalDateTime timestamp, String data, String raw) {}
