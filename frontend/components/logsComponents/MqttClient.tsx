import { createContext, useContext, useEffect, useRef, useState } from "react";
import mqtt from "mqtt";
import { LogEntry } from "@/frontend/types";

const MqttContext = createContext(null);

export const MqttProvider = ({ children }) => {
  const clientRef = useRef<mqtt.MqttClient | null>(null);
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState<LogEntry[]>([]);

  useEffect(() => {
    console.log("MQTT: Connecting…");

    const client = mqtt.connect(`ws://${window.location.hostname}:9001`, {
      clientId: "react_global_" + Math.random().toString(16).slice(2),
      username: "myuser",
      password: "1234",
      reconnectPeriod: 2000,
      keepalive: 20,
    });

    clientRef.current = client;

    client.on("connect", () => {
      console.log("✔ MQTT connected");
      setConnected(true);
      client.subscribe("test/topic");
    });

    client.on("message", (topic, msg) => {
      let data;

      try {
        data = JSON.parse(msg.toString());
      } catch {
        data = {
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          level: "info",
          message: msg.toString(),
          tag: topic,
        };
      }

      const log: LogEntry = {
        id: data.id ?? crypto.randomUUID(),
        timestamp: data.timestamp ?? new Date().toISOString(),
        level: data.level ?? "info",
        message: data.message ?? "",
        tag: data.tag ?? topic,
        isAnomaly: data.isAnomaly ?? false,
      };

      setMessages(prev => [...prev, log]);
    });

    client.on("close", () => {
      console.log("✘ MQTT disconnected");
      setConnected(false);
    });

    // ✅ PROPER cleanup
    return () => {
      console.log("MQTT: Cleanup disconnect…");
      client.end(true); // Ensures no reconnection attempts
    };
  }, []);

  return (
    <MqttContext.Provider value={{ connected, messages, setMessages }}>
      {children}
    </MqttContext.Provider>
  );
};

export const useMqttStore = () => useContext(MqttContext);
