package com.spectramonitor.repository;

import com.spectramonitor.model.App;
import com.spectramonitor.model.LogSession;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface LogSessionsRepo extends MongoRepository<LogSession, String> {

    List<LogSession> findByDeviceId(String deviceId);
}
