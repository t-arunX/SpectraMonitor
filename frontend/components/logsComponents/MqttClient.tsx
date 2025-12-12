import { createContext, useContext, useEffect, useRef, useState } from "react";
import mqtt from "mqtt";
import { LogEntry } from "@/types";

const MqttContext = createContext(null);

export const MqttProvider = ({ children }) => {
  const clientRef = useRef<mqtt.MqttClient | null>(null);
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState<LogEntry[]>([]);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    console.log("MQTT: Connecting…");

    // Determine if we should use WSS (secure WebSocket) for HTTPS pages
    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
    const hostname = window.location.hostname;
    const port = window.location.protocol === 'https:' ? 8883 : 9001;
    
    const client = mqtt.connect(`${protocol}://${hostname}:${port}`, {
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
      client.subscribe("test/topic");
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
        data: data.message ?? "",
        raw: data.message ?? "",
        tag: data.tag ?? topic,
        isAnomaly: data.isAnomaly ?? false,
      };

      setMessages(prev => [...prev, log]);
    });

    client.on("close", () => {
      console.log("✘ MQTT disconnected");
      setConnected(false);
      setError("Disconnected");
    });

    // ✅ PROPER cleanup
    return () => {
      console.log("MQTT: Cleanup disconnect…");
      client.end(true); // Ensures no reconnection attempts
    };
  }, []);

  return (
    <MqttContext.Provider value={{ error, connected, messages, setMessages }}>
      {children}
    </MqttContext.Provider>
  );
};

export const useMqttStore = () => useContext(MqttContext);
