package com.watchdog.mapsbackend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;

@RestController
public class GeocodeController {
    @GetMapping("/geocode")
    public Map<String, Object> geocode(@RequestParam("q") String q) {
        // Placeholder: return dummy coordinates for any query
        return Map.of(
                "lat", 0.0,
                "lon", 0.0,
                "display_name", q,
                "boundingbox", new double[] { 0.0, 0.0, 0.0, 0.0 });
    }
}
