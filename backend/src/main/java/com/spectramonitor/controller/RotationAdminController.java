package com.spectramonitor.controller;

import com.spectramonitor.services.IndexBuilder;
import com.spectramonitor.services.LogBenchmarkService;
import com.spectramonitor.services.LogRotationService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Path;
import java.time.LocalDate;

@RestController
@RequestMapping("/api/admin/logs")
public class RotationAdminController {

    private final LogRotationService rotationService;
    private final IndexBuilder indexBuilder;
    private final LogBenchmarkService benchmarkService;

    public RotationAdminController(LogRotationService rotationService,
                                   IndexBuilder indexBuilder,
                                   LogBenchmarkService benchmarkService) {
        this.rotationService = rotationService;
        this.indexBuilder = indexBuilder;
        this.benchmarkService = benchmarkService;
    }

    @PostMapping("/rotate")
    public String rotateNow() throws Exception {
        rotationService.rotateNow();
        return "rotate-scheduled";
    }

    @PostMapping("/index")
    public String buildIndex(@RequestParam("date") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) throws Exception {
        String filename = date.toString() + ".log";
        indexBuilder.buildIndex(Path.of("logs", filename).toFile(), 1000);
        return "index-built";
    }

    @GetMapping("/benchmark")
    public Object benchmark(@RequestParam("file") String file, @RequestParam(value = "lines", defaultValue = "100000") int lines) throws Exception {
        var res = benchmarkService.runReadBenchmark(Path.of("logs", file), lines);
        return res;
    }
}
