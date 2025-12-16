import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import mqtt from "mqtt";
import { LogEntry } from "../types";

interface MqttContextType {
  error: string;
  connected: boolean;
  messages: LogEntry[];
  setMessages: React.Dispatch<React.SetStateAction<LogEntry[]>>;
}

const MqttContext = createContext<MqttContextType | null>(null);

export const MqttProvider = ({ children }: { children: React.ReactNode }) => {
  const clientRef = useRef<mqtt.MqttClient | null>(null);
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState<LogEntry[]>([]);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    // Determine hostname to allow local dev or production
    const host = window.location.hostname === 'localhost' ? 'localhost' : window.location.hostname;
    // Defaulting to standard ws/mqtt port if not specified
    const url = `ws://${host}:9001`;
    console.log("MQTT: Connecting to", url);

    const client = mqtt.connect(url, {
      clientId: "react_global_" + Math.random().toString(16).slice(2),
      username: "myuser",
      password: "1234",
      reconnectPeriod: 15000,
      keepalive: 20,
    });

    client.on("error", (err) => {
      console.error("✘ MQTT error:", err);
      setError(err.message);
    });

    clientRef.current = client;

    client.on("connect", () => {
      console.log("✔ MQTT connected");
      setConnected(true);
      setError("");
      client.subscribe("test/topic");
      client.subscribe("logs/#"); // Also subscribe to wildcard logs if available
    });

    client.on("reconnect", () => {
      console.log("MQTT: Reconnecting…");
      setError("Reconnecting");
    });

    client.on("offline", () => {
      console.log("MQTT: Offline");
      setError("Offline");
    });

    client.on("end", () => {
      console.log("MQTT: Disconnected");
      setError("Disconnected");
    });

    client.on("message", (topic, msg) => {
      let data;
      const payloadStr = msg.toString();

      try {
        data = JSON.parse(payloadStr);
      } catch {
        // Not JSON, treat as raw string
        data = {
          message: payloadStr,
        };
      }

      // Map to new LogEntry structure
      const log: LogEntry = {
        id: data.id ?? crypto.randomUUID(),
        timestamp: data.timestamp ?? new Date().toISOString(),
        level: (data.level || "INFO").toUpperCase() as any,
        service: data.service || data.tag || topic,
        message: data.message || data.data || payloadStr,
        // Legacy fields for backward compat
        tag: data.tag || topic,
        data: data.message || payloadStr,
        raw: payloadStr,
        isAnomaly: data.isAnomaly ?? false,
      };

      setMessages(prev => [...prev.slice(-499), log]); // Limit buffer size
    });

    client.on("close", () => {
      console.log("✘ MQTT disconnected");
      setConnected(false);
      setError("Disconnected");
    });

    return () => {
      console.log("MQTT: Cleanup disconnect…");
      client.end(true);
    };
  }, []);

  return (
    <MqttContext.Provider value={{ error, connected, messages, setMessages }}>
      {children}
    </MqttContext.Provider>
  );
};

export const useMqttStore = () => {
  const context = useContext(MqttContext);
  // Allow null context to avoid crashing if used outside provider, but typings suggest it returns MqttContextType | null
  return context;
};
