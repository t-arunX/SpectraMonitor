package com.watchdog.mapsbackend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;

@RestController
public class RoutingController {

    @GetMapping("/route")
    public Map<String, Object> route(@RequestParam("start") String start, @RequestParam("end") String end,
            @RequestParam(name = "mode", defaultValue = "driving") String mode) {
        // Placeholder: return dummy route data
        return Map.of(
                "polyline", "",
                "distance", 0,
                "duration", 0,
                "instructions", new String[] {});
    }
}
