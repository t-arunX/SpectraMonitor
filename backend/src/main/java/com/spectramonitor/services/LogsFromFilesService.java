package com.spectramonitor.services;

import com.spectramonitor.model.LogEntryDto;
import com.spectramonitor.model.LogsPage;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import org.springframework.web.servlet.mvc.method.annotation.ResponseBodyEmitter;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Collectors;

@Service
public class LogsFromFilesService {

    private static final DateTimeFormatter DATETIME_FORMAT = DateTimeFormatter.ISO_DATE_TIME;
    private static final DateTimeFormatter DATE_FILENAME = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    // safety limits
    private static final int MAX_PAGE_SIZE = 2000;           // maximum page size allowed
    private static final long MAX_TOTAL_RESULTS = 200_000;   // maximum total to count/return in queries

    // indexing tune: save byte offset every INDEX_STEP_LINES lines
    private static final int INDEX_STEP_LINES = 1000;

    @Value("${logs.dir:logs}")
    private String logsDir;

    // simple in-memory per-file index: filename -> (list of offsets)
    private final Map<String, FileIndex> indices = new ConcurrentHashMap<>();

    // executor for async tasks
    private final ExecutorService executor = Executors.newCachedThreadPool();

    @PostConstruct
    public void init() {
        // optionally pre-index most recent files in background
        executor.submit(this::warmRecentFiles);
    }

    private void warmRecentFiles() {
        try {
            Path dir = Paths.get(logsDir);
            if (!Files.exists(dir)) return;

            // index last 3 files (if exist)
            List<Path> files = Files.list(dir).filter(p -> p.getFileName().toString().endsWith(".log"))
                    .sorted(Comparator.reverseOrder()).limit(3).toList();

            for (Path p : files) {
                buildIndexIfAbsent(p.getFileName().toString());
            }
        } catch (Exception e) {
            // ignore warming errors
            e.printStackTrace();
        }
    }

    // ---------------------------
    // Public API: paged query
    // ---------------------------
    public LogsPage queryPaged(LocalDateTime from, LocalDateTime to, String keyword, int page, int size) throws Exception {
        if (from == null || to == null) throw new IllegalArgumentException("from and to must be provided");
        if (to.isBefore(from)) throw new IllegalArgumentException("to must be after from");
        if (size <= 0) size = 100;
        if (size > MAX_PAGE_SIZE) throw new IllegalArgumentException("size exceeds maximum of " + MAX_PAGE_SIZE);

        // determine date range
        LocalDate start = from.toLocalDate();
        LocalDate end = to.toLocalDate();

        long skip = (long) page * size;
        AtomicLong totalCounter = new AtomicLong(0);
        List<LogEntryDto> pageBuffer = new ArrayList<>(size);

        // iterate through files in date order
        LocalDate d = start;
        while (!d.isAfter(end)) {
            String filename = DATE_FILENAME.format(d) + ".log";
            Path path = Paths.get(logsDir, filename);
            if (Files.exists(path)) {
                // try to seek close to 'from' using index if possible
                try (RandomAccessFile raf = new RandomAccessFile(path.toFile(), "r")) {
                    long startOffset = findOffsetForDate(raf, filename, (d.equals(start) ? from : null));
                    // stream from startOffset
                    try (BufferedReader reader = new BufferedReader(new InputStreamReader(new FileInputStream(raf.getFD()), StandardCharsets.UTF_8))) {
                        // skip until file pointer matches startOffset
                        // Note: BufferedReader doesn't expose file pointer, so reposition using raf.
                        raf.seek(startOffset);
                        reader.skip(0); // keep reader consistent if needed
                        String line;
                        while ((line = reader.readLine()) != null) {
                            // parse
                            int sep = line.indexOf(" | ");
                            if (sep <= 0) continue;
                            String dateStr = line.substring(0, sep).trim();
                            String data = line.substring(sep + 3);
                            LocalDateTime ts;
                            try {
                                ts = LocalDateTime.parse(dateStr, DATETIME_FORMAT);
                            } catch (Exception ex) {
                                // ignore parse errors
                                continue;
                            }
                            if (ts.isBefore(from)) continue;
                            if (ts.isAfter(to)) {
                                // later than requested; if this file is beyond 'to' we can break
                                if (d.equals(end)) {
                                    break;
                                } else {
                                    // break this file loop when past date boundary
                                    break;
                                }
                            }

                            // keyword filter
                            if (keyword != null && !keyword.isEmpty() && !line.contains(keyword)) {
                                continue;
                            }

                            long t = totalCounter.incrementAndGet();
                            // if still in skip range, continue
                            if (t <= skip) continue;

                            if (pageBuffer.size() < size) {
                                pageBuffer.add(new LogEntryDto(ts, data, line));
                            } else {
                                // we've filled the page; but still count totals (we read until end to compute total, but we must respect MAX_TOTAL_RESULTS)
                                if (totalCounter.get() > MAX_TOTAL_RESULTS) {
                                    throw new IllegalArgumentException("Result set too large");
                                }
                            }
                        } // end while reading lines
                    }
                }
            }
            d = d.plusDays(1);
            // optimization: stop early if pageBuffer is full and we also counted enough such that skipping future files won't change total for earlier pages — but for correctness we must count total. To avoid heavy full-scan, we can optionally not compute total precisely (see note).
        }

        long total = totalCounter.get();
        return new LogsPage(page, size, total, pageBuffer);
    }

    // ---------------------------
    // SSE streaming endpoint
    // ---------------------------
    public SseEmitter streamRangeAsSse(LocalDateTime from, LocalDateTime to, String keyword) {
        SseEmitter emitter = new SseEmitter(0L); // no timeout
        executor.submit(() -> {
            try {
                streamRangeToEmitter(from, to, keyword, (line, ts) -> {
                    try {
                        // send a simple JSON-like string or NDJSON object
                        Map<String, Object> obj = Map.of("timestamp", ts.toString(), "data", line);
                        emitter.send(obj);
                    } catch (IOException e) {
                        // client disconnected
                        throw new RuntimeException(e);
                    }
                });
                emitter.complete();
            } catch (Exception ex) {
                emitter.completeWithError(ex);
            }
        });
        return emitter;
    }

    // ---------------------------
    // NDJSON streaming to ResponseBodyEmitter
    // ---------------------------
    public ResponseBodyEmitter streamRangeAsNdjson(LocalDateTime from, LocalDateTime to, String keyword) {
        ResponseBodyEmitter emitter = new ResponseBodyEmitter(0L);
        executor.submit(() -> {
            try {
                streamRangeToEmitter(from, to, keyword, (line, ts) -> {
                    try {
                        // build JSON line manually to avoid heavy libs; keep simple NDJSON
                        String json = "{\"timestamp\":\"" + ts + "\",\"data\":\"" + escapeForJson(line) + "\"}\n";
                        emitter.send(json);
                    } catch (IOException e) {
                        throw new RuntimeException(e);
                    }
                });
                emitter.complete();
            } catch (Exception ex) {
                emitter.completeWithError(ex);
            }
        });
        return emitter;
    }

    private static String escapeForJson(String s) {
        return s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n").replace("\r", "\\r");
    }

    // functional interface used for streaming callbacks
    @FunctionalInterface
    private interface LineCallback {
        void onLine(String rawLine, LocalDateTime ts) throws Exception;
    }

    // core streaming logic: scans files in-date order, applies filters and calls callback
    private void streamRangeToEmitter(LocalDateTime from, LocalDateTime to, String keyword, LineCallback cb) throws Exception {
        if (from == null || to == null) throw new IllegalArgumentException("from/to required");
        if (to.isBefore(from)) throw new IllegalArgumentException("invalid range");

        LocalDate start = from.toLocalDate();
        LocalDate end = to.toLocalDate();

        LocalDate d = start;
        long emitted = 0;
        while (!d.isAfter(end)) {
            Path path = Paths.get(logsDir, DATE_FILENAME(d) + ".log");
            if (Files.exists(path)) {
                try (RandomAccessFile raf = new RandomAccessFile(path.toFile(), "r")) {
                    long startOffset = findOffsetForDate(raf, path.getFileName().toString(), (d.equals(start) ? from : null));
                    raf.seek(startOffset);
                    try (BufferedReader reader = new BufferedReader(new InputStreamReader(new FileInputStream(raf.getFD()), StandardCharsets.UTF_8))) {
                        String line;
                        while ((line = reader.readLine()) != null) {
                            int sep = line.indexOf(" | ");
                            if (sep <= 0) continue;
                            String dateStr = line.substring(0, sep).trim();
                            LocalDateTime ts;
                            try {
                                ts = LocalDateTime.parse(dateStr, DATETIME_FORMAT);
                            } catch (Exception ex) {
                                continue;
                            }

                            if (ts.isBefore(from)) continue;
                            if (ts.isAfter(to)) {
                                // end for this file / range
                                break;
                            }
                            if (keyword != null && !keyword.isEmpty() && !line.contains(keyword)) continue;

                            cb.onLine(line.substring(sep + 3), ts);
                            emitted++;
                            if (emitted > MAX_TOTAL_RESULTS)
                                throw new IllegalArgumentException("Too many results to stream");
                        }
                    }
                }
            }
            d = d.plusDays(1);
        }
    }

    private static String DATE_FILENAME(LocalDate d) {
        return d.format(DATE_FILENAME);
    }

    // -------------------------------------
    // Simple index builder / accessor
    // -------------------------------------
    private void buildIndexIfAbsent(String filename) {
        indices.computeIfAbsent(filename, fn -> {
            try {
                FileIndex idx = new FileIndex(Paths.get(logsDir, fn).toFile());
                idx.buildIndex();
                return idx;
            } catch (Exception e) {
                // if indexing fails, return empty index
                return new FileIndex(null);
            }
        });
    }

    // find approximate offset for a file and a target datetime (null => start of file)
    private long findOffsetForDate(RandomAccessFile raf, String filename, LocalDateTime target) {
        try {
            if (target == null) return 0L;
            buildIndexIfAbsent(filename);
            FileIndex idx = indices.get(filename);
            if (idx == null || !idx.hasIndex()) return 0L;

            // find nearest checkpoint whose timestamp <= target
            int pos = idx.findNearestPosition(target);
            long offset = idx.getOffsetAt(pos);
            // safeguard offset bounds
            long len = raf.length();
            if (offset < 0) offset = 0;
            if (offset > len) offset = 0;
            return offset;
        } catch (Exception e) {
            return 0L;
        }
    }

    // -------------------------------------
    // FileIndex class: lightweight index
    // -------------------------------------
    private static class FileIndex {
        private final File file;
        private final List<Long> offsets = new ArrayList<>();
        private final List<LocalDateTime> timestamps = new ArrayList<>();
        private boolean indexed = false;

        FileIndex(File file) {
            this.file = file;
        }

        boolean hasIndex() {
            return indexed;
        }

        void buildIndex() {
            if (file == null || !file.exists()) return;
            try (BufferedReader reader = new BufferedReader(new FileReader(file))) {
                String line;
                long pos = 0;
                long lineCount = 0;
                while ((line = reader.readLine()) != null) {
                    int sep = line.indexOf(" | ");
                    if (sep > 0) {
                        String dateStr = line.substring(0, sep).trim();
                        try {
                            LocalDateTime ts = LocalDateTime.parse(dateStr, DATETIME_FORMAT);
                            if (lineCount % INDEX_STEP_LINES == 0) {
                                offsets.add(pos);
                                timestamps.add(ts);
                            }
                        } catch (Exception ex) { /* ignore parse */ }
                    }
                    // update pos: approximate by bytes of line + newline (best-effort)
                    pos += line.getBytes(StandardCharsets.UTF_8).length + System.lineSeparator().getBytes(StandardCharsets.UTF_8).length;
                    lineCount++;
                    // safe abort for huge files? we index whole file — acceptable for 500MB with a reasonable step
                }
                indexed = true;
            } catch (Exception e) {
                // ignore indexing error
            }
        }

        // return index position (0..n-1) whose timestamp <= target
        int findNearestPosition(LocalDateTime target) {
            if (timestamps.isEmpty()) return 0;
            int idx = Collections.binarySearch(timestamps, target);
            if (idx >= 0) return idx;
            int insert = -idx - 1;
            return Math.max(0, insert - 1);
        }

        long getOffsetAt(int pos) {
            if (pos < 0 || pos >= offsets.size()) return 0L;
            return offsets.get(pos);
        }
    }
}
