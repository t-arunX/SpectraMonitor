package com.watchdog.mapsbackend.controller;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@RestController
public class TileController {
    private static final String TILE_ROOT = "tiles";

    public TileController() {
        System.out.println("TileController initialized. CWD: " + System.getProperty("user.dir"));
    }

    @GetMapping(value = "/tiles/{z}/{x}/{y}.png", produces = MediaType.IMAGE_PNG_VALUE)
    public Mono<byte[]> getTile(@PathVariable("z") String z, @PathVariable("x") String x, @PathVariable("y") String y) {
        // Path matches generator script structure: tiles/z/x/y.png
        Path tilePath = Paths.get(TILE_ROOT, z, x, y + ".png");
        System.out.println("Serving tile: " + tilePath.toAbsolutePath());

        return Mono.fromCallable(() -> {
            if (Files.exists(tilePath)) {
                return Files.readAllBytes(tilePath);
            } else {
                // If not found, return empty or default
                // For now, throw to trigger 404 behavior or return default
                return new byte[0];
            }
        })
                .flatMap(bytes -> {
                    if (bytes.length == 0)
                        return Mono.empty();
                    return Mono.just(bytes);
                })
                .onErrorResume(e -> Mono.empty());
    }
}
