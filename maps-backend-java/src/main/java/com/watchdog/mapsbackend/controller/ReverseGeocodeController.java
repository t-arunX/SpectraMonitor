package com.watchdog.mapsbackend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;

@RestController
public class ReverseGeocodeController {
    @GetMapping("/reverse")
    public Map<String, Object> reverseGeocode(@RequestParam("lat") double lat, @RequestParam("lon") double lon) {
        // Placeholder: return dummy address for given coordinates
        return Map.of(
                "display_name", "Dummy Location",
                "lat", lat,
                "lon", lon,
                "boundingbox", new double[] { lat, lat, lon, lon });
    }
}
