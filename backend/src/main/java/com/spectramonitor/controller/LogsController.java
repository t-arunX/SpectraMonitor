package com.spectramonitor.controller;

import com.spectramonitor.model.LogsPage;
import com.spectramonitor.services.LogsFromFilesService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import org.springframework.web.servlet.mvc.method.annotation.ResponseBodyEmitter;

import java.time.LocalDateTime;
import java.util.concurrent.CompletableFuture;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/logs")
public class LogsController {

    private final LogsFromFilesService logsService;

    // paged query
    @GetMapping("/query")
    public CompletableFuture<LogsPage> queryPaged(
            @RequestParam("from")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam("to")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to,
            @RequestParam(value = "keyword", required = false) String keyword,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "200") int size
    ) {
        // run asynchronously to avoid blocking servlet thread
        return CompletableFuture.supplyAsync(() -> {
            try {
                return logsService.queryPaged(from, to, keyword, page, size);
            } catch (Exception ex) {
                throw new RuntimeException(ex);
            }
        });
    }

    // SSE streaming endpoint (real time-ish)
    @GetMapping(path = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamAsSse(
            @RequestParam("from")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam("to")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to,
            @RequestParam(value = "keyword", required = false) String keyword
    ) {
        return logsService.streamRangeAsSse(from, to, keyword);
    }

    // NDJSON streaming endpoint (for downloads or programmatic consumption)
    @GetMapping(path = "/ndjson", produces = "application/x-ndjson")
    public ResponseBodyEmitter streamNdjson(
            @RequestParam("from")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam("to")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to,
            @RequestParam(value = "keyword", required = false) String keyword
    ) {
        return logsService.streamRangeAsNdjson(from, to, keyword);
    }
}
