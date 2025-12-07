package com.spectramonitor.model;

import java.util.List;

public record LogsPage(int page, int size, long total, List<LogEntryDto> data) {}
