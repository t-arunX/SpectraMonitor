package com.spectramonitor.model;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;


@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ToString
@Document(collection = "logSessions")
public class LogSession {

    @Id
    private String id;

    private String startedAt;
    private String deviceId;
    private String sessionName;
    private String description;

    private IdxMetadata idxMetadata;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @ToString
    public static class IdxMetadata {
//        @JsonFormat(shape = JsonFormat.Shape.STRING)
        private String fromTimestamp;

//        @JsonFormat(shape = JsonFormat.Shape.STRING)
        private String toTimestamp;
    }
}