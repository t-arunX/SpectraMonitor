package com.spectramonitor.model.responseEntities;

import com.spectramonitor.model.LogSession;
import lombok.Data;

@Data
public class LogSessionResponse {
    String id;
    String title;
    String preview;
    String timestamp;

    public static LogSessionResponse toResponse(LogSession logSession) {
        final LogSessionResponse res = new LogSessionResponse();
        res.id = logSession.getId();
        res.title = logSession.getSessionName();
        res.preview = logSession.getDescription();
        res.timestamp = logSession.getStartedAt();
        return res;
    }
}
