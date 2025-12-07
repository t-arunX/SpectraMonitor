package com.spectramonitor.controller;

import com.spectramonitor.model.*;
import com.spectramonitor.model.responseEntities.LogSessionResponse;
import com.spectramonitor.repository.*;
import com.spectramonitor.services.LogsFromFilesService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.CompletableFuture;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class ApiController {

    @Autowired
    private AppRepository appRepository;

    @Autowired
    private DeviceRepository deviceRepository;

    @Autowired
    private LogRepository logRepository;

    @Autowired
    private FeatureFlagRepository featureFlagRepository;

    @Autowired
    private CrashReportRepository crashReportRepository;

    @Autowired
    private PerformanceMetricRepository performanceMetricRepository;

    @Autowired
    private NetworkRequestRepository networkRequestRepository;

    @Autowired
    private LogSessionsRepo logSessionsRepo;

    private final LogsFromFilesService logsService;


    @GetMapping("/apps")
    public List<App> getApps() {
        return appRepository.findAll();
    }

    @PostMapping("/apps")
    public ResponseEntity<App> createApp(@RequestBody Map<String, Object> body) {
        App app = new App();
        app.setId("app_" + System.currentTimeMillis());
        app.setName((String) body.get("name"));
        app.setPlatform((String) body.get("platform"));
        app.setDescription((String) body.get("description"));
        app.setIcon((String) body.get("icon"));
        app.setApiKey("sk_live_" + UUID.randomUUID().toString().replace("-", "").substring(0, 24));
        app.setCreatedAt(new Date());
        
        App savedApp = appRepository.save(app);
        return ResponseEntity.status(201).body(savedApp);
    }

    @DeleteMapping("/apps/{appId}")
    public ResponseEntity<Void> deleteApp(@PathVariable String appId) {
        appRepository.deleteById(appId);
        deviceRepository.deleteByAppId(appId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/apps/{appId}/devices")
    public List<Device> getDevices(@PathVariable String appId) {
        List<Device> devices = deviceRepository.findByAppId(appId);
        devices.stream().forEach(device -> System.out.println(device.getDeviceId()));
        return devices;
    }

    @PostMapping("/apps/{appId}/devices")
    public ResponseEntity<Device> createDevice(@PathVariable String appId, @RequestBody Map<String, Object> body) {
        Device device = new Device();
        device.setDeviceId((String) body.getOrDefault("id", "device_" + System.currentTimeMillis()));
        device.setAppId(appId);
        device.setModel((String) body.getOrDefault("model", "Unknown"));
        device.setOsVersion((String) body.getOrDefault("osVersion", "Unknown"));
        device.setUserName((String) body.getOrDefault("userName", "Test User"));
        device.setStatus((String) body.getOrDefault("status", "online"));
        device.setLastSeen(new Date());
        
        Device savedDevice = deviceRepository.save(device);
        return ResponseEntity.status(201).body(savedDevice);
    }

    @GetMapping("/devices/{deviceId}")
    public ResponseEntity<Device> getDevice(@PathVariable String deviceId) {
        return deviceRepository.findByDeviceIdEquals(deviceId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/devices/{deviceId}/logs")
    public List<LogEntry> getLogs(@PathVariable String deviceId,
                                   @RequestParam(defaultValue = "100") int limit) {
        List<LogEntry> logs = logRepository.findByDeviceIdOrderByCreatedAtDesc(
                deviceId, 
                PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "createdAt"))
        );
        Collections.reverse(logs);
        return logs;
    }

    @GetMapping("/flags")
    public List<FeatureFlag> getFlags() {
        return featureFlagRepository.findAll();
    }

    @PostMapping("/flags")
    public FeatureFlag createFlag(@RequestBody FeatureFlag flag) {
        FeatureFlag savedFlag = featureFlagRepository.save(flag);
        return savedFlag;
    }

    @PutMapping("/flags/{id}")
    public ResponseEntity<FeatureFlag> updateFlag(@PathVariable String id, @RequestBody Map<String, Object> body) {
        return featureFlagRepository.findByIdEquals(id)
                .map(flag -> {
                    if (body.containsKey("enabled")) {
                        flag.setEnabled((Boolean) body.get("enabled"));
                    }
                    if (body.containsKey("rolloutPercentage")) {
                        flag.setRolloutPercentage((Integer) body.get("rolloutPercentage"));
                    }
                    if (body.containsKey("name")) {
                        flag.setName((String) body.get("name"));
                    }
                    if (body.containsKey("description")) {
                        flag.setDescription((String) body.get("description"));
                    }
                    FeatureFlag updated = featureFlagRepository.save(flag);
                    return ResponseEntity.ok(updated);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/devices/{deviceId}/logSessions")
    public ResponseEntity<List<LogSessionResponse>> getLogSessions(@PathVariable String deviceId) {
        try {
            final List<LogSession> result = logSessionsRepo.findByDeviceId(deviceId);
            final List<LogSessionResponse> response = result.stream().map(LogSessionResponse::toResponse).toList();
            return ResponseEntity.ok(response);
        } catch (Exception ex) {
            log.error(ex.toString());
        }
        return ResponseEntity.status(500).body(Collections.emptyList());
    }


    @GetMapping("/devices/{sessionId}/logBySessionId")
    public CompletableFuture<LogsPage> getLogBySessionId(
            @PathVariable String sessionId,
            @RequestParam(value = "page", defaultValue = "0") int page, @RequestParam(value = "size", defaultValue = "50") int size) {
        return CompletableFuture.supplyAsync(() -> {
            try {
                try {
                    Thread.sleep(800); // ← Delay 1.5 seconds
                } catch (InterruptedException ignored) {}

                final Optional<LogSession> foundSession = logSessionsRepo.findById(sessionId);
                if(foundSession.isPresent()) {
                    final LogSession.IdxMetadata fromTo = foundSession.get().getIdxMetadata();
                    System.out.println(fromTo);
                    LocalDateTime fromDateTime = LocalDateTime.parse(fromTo.getFromTimestamp());
                    LocalDateTime toDateTime = LocalDateTime.parse(fromTo.getToTimestamp());
                    return logsService.queryPaged(fromDateTime, toDateTime, null, page, size);
                }
                return null;
            } catch (Exception ex) {
                throw new RuntimeException(ex);
            }
        });
    }

    @PostMapping("/devices/{deviceId}/logs")
    public ResponseEntity<LogEntry> addLog(@PathVariable String deviceId, @RequestBody Map<String, Object> body) {
        LogEntry log = new LogEntry();
        log.setDeviceId(deviceId);
        log.setLevel((String) body.getOrDefault("level", "info"));
        log.setMessage((String) body.get("message"));
        log.setTag((String) body.getOrDefault("tag", "app"));
        log.setTimestamp((String) body.getOrDefault("timestamp", new Date().toString()));
        log.setIsAnomaly((Boolean) body.getOrDefault("isAnomaly", false));
        LogEntry saved = logRepository.save(log);
        return ResponseEntity.status(201).body(saved);
    }

    @PostMapping("/devices/{deviceId}/crashes")
    public ResponseEntity<CrashReport> addCrash(@PathVariable String deviceId, @RequestBody Map<String, Object> body) {
        CrashReport crash = new CrashReport();
        crash.setId("crash_" + System.currentTimeMillis());
        crash.setAppId((String) body.getOrDefault("appId", ""));
        crash.setType((String) body.getOrDefault("type", "Exception"));
        crash.setTitle((String) body.get("title"));
        crash.setSubtitle((String) body.getOrDefault("subtitle", ""));
        crash.setError((String) body.get("error"));
        crash.setStackTrace((String) body.getOrDefault("stackTrace", ""));
        crash.setAffectedFile((String) body.getOrDefault("affectedFile", ""));
        crash.setEventsCount((Integer) body.getOrDefault("eventsCount", 1));
        crash.setUsersCount((Integer) body.getOrDefault("usersCount", 1));
        crash.setTimestamp(new Date().toString());
        CrashReport saved = crashReportRepository.save(crash);
        return ResponseEntity.status(201).body(saved);
    }

    @GetMapping("/devices/{deviceId}/crashes")
    public List<CrashReport> getCrashes(@PathVariable String deviceId) {
        return crashReportRepository.findAll();
    }

    @PostMapping("/devices/{deviceId}/metrics")
    public ResponseEntity<PerformanceMetric> addMetric(@PathVariable String deviceId, @RequestBody Map<String, Object> body) {
        PerformanceMetric metric = new PerformanceMetric();
        metric.setDeviceId(deviceId);
        metric.setCpuUsage(((Number) body.getOrDefault("cpuUsage", 0)).doubleValue());
        metric.setMemoryUsage(((Number) body.getOrDefault("memoryUsage", 0)).doubleValue());
        metric.setBatteryLevel(((Number) body.getOrDefault("batteryLevel", 100)).doubleValue());
        metric.setTemperature(((Number) body.getOrDefault("temperature", 35)).intValue());
        metric.setFps(((Number) body.getOrDefault("fps", 60L)).longValue());
        metric.setUploadSpeed(((Number) body.getOrDefault("uploadSpeed", 0L)).longValue());
        metric.setDownloadSpeed(((Number) body.getOrDefault("downloadSpeed", 0L)).longValue());
        PerformanceMetric saved = performanceMetricRepository.save(metric);
        return ResponseEntity.status(201).body(saved);
    }

    @GetMapping("/devices/{deviceId}/metrics")
    public List<PerformanceMetric> getMetrics(@PathVariable String deviceId,
                                              @RequestParam(defaultValue = "50") int limit) {
        return performanceMetricRepository.findByDeviceIdOrderByTimestampDesc(
                deviceId,
                PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "timestamp"))
        );
    }

    @PostMapping("/devices/{deviceId}/network")
    public ResponseEntity<NetworkRequest> addNetworkRequest(@PathVariable String deviceId, @RequestBody Map<String, Object> body) {
        NetworkRequest request = new NetworkRequest();
        request.setDeviceId(deviceId);
        request.setMethod((String) body.getOrDefault("method", "GET"));
        request.setUrl((String) body.get("url"));
        request.setStatusCode(((Number) body.getOrDefault("statusCode", 200)).intValue());
        request.setDuration(((Number) body.getOrDefault("duration", 0L)).longValue());
        request.setRequestSize(((Number) body.getOrDefault("requestSize", 0L)).longValue());
        request.setResponseSize(((Number) body.getOrDefault("responseSize", 0L)).longValue());
        request.setError((String) body.getOrDefault("error", ""));
        NetworkRequest saved = networkRequestRepository.save(request);
        return ResponseEntity.status(201).body(saved);
    }

    @GetMapping("/devices/{deviceId}/network")
    public List<NetworkRequest> getNetworkRequests(@PathVariable String deviceId,
                                                   @RequestParam(defaultValue = "100") int limit) {
        return networkRequestRepository.findByDeviceIdOrderByTimestampDesc(
                deviceId,
                PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "timestamp"))
        );
    }
}
