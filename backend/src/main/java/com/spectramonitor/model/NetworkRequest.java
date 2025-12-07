package com.spectramonitor.model;

import lombok.Getter;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.Date;

@Setter
@Getter
@Document(collection = "networkLogs")
public class NetworkRequest {
    @Id
    private String mongoId;
    private String deviceId;
    private String method;
    private String url;
    private Integer statusCode;
    private Long duration;
    private Long requestSize;
    private Long responseSize;
    private String error;
    private String timestamp;

    public NetworkRequest() {
        this.timestamp = new Date().toString();
    }

}
