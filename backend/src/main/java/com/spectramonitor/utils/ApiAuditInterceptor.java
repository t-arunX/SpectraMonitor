package com.spectramonitor.utils;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.time.Instant;

import static java.lang.System.out;

@Component
public class ApiAuditInterceptor implements HandlerInterceptor {

    private static final Logger logger = LoggerFactory.getLogger(ApiAuditInterceptor.class);

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {

        request.setAttribute("startTime", Instant.now().toEpochMilli());
        return true; // continue request
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) {

        long start = (long) request.getAttribute("startTime");
        long duration = Instant.now().toEpochMilli() - start;

        String log = String.format(
                "API CALL -> Method: %s, Path: %s, Status: %d, IP: %s, Duration: %dms",
                request.getMethod(),
                request.getRequestURI(),
                response.getStatus(),
                request.getRemoteAddr(),
                duration
        );
        if(response.getStatus() >= 300) {
            logger.error(log);
        }else{
            out.println(log);
        }
    }
}
