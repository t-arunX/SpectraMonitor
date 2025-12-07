# Copilot / AI Agent Instructions for SpectraMonitor

This file contains concise, actionable guidance for AI coding agents working in this repository.

Keep it short and specific — follow these patterns when making changes.

1) Big-picture architecture
- Backend: Spring Boot app in `backend/` (Java 17, Maven). Main class: `backend/src/main/java/com/spectramonitor/SpectraApplication.java`.
- Persistence: MongoDB (configured in `backend/src/main/resources/application.properties`).
- Realtime: native WebSocket handler registered at `/ws` (`backend/src/main/java/com/spectramonitor/config/WebSocketConfig.java`).
- Messaging: MQTT client using Eclipse Paho (`backend/src/main/java/com/spectramonitor/config/MqttConfig.java`). MQTT settings in `application.properties` (`mqtt.host`, `mqtt.topic`, etc.).
- Frontend: Vite + React + TypeScript at the repo root. Entry points: `index.tsx`, `App.tsx`. Frontend services in `services/` and UI in `components/`.

2) Important integration points & message formats
- REST base: `http://localhost:9090/api` (see `API_DOCUMENTATION.md`).
- WebSocket: backend expects JSON messages with shape `{ event: string, data: any }`. Frontend `services/apiClient.ts` expects the server to send the same shape and dispatches by `event` (e.g. `log:new`, `screen:frame`). Use `/ws` path.
- MQTT: backend config uses `mqtt.host` (default `tcp://localhost:1883`). When interacting with MQTT behavior read `MqttConfig.java` to follow publish/subscribe patterns.

3) Where to make changes
- New REST endpoints: add controllers in `backend/src/main/java/com/spectramonitor/controller/` and corresponding tests under `backend/src/test` (if added).
- Data models: `backend/src/main/java/com/spectramonitor/model/` — these map directly to MongoDB collections.
- Business logic and background work: `backend/src/main/java/com/spectramonitor/services/` and `socket/` for WS handlers.
- Frontend: update UI components in `components/`, and update realtime handling in `services/apiClient.ts`.

4) Build / run / debug (developer workflows)
- Requirements: Java 17, Maven, Node 18+, MongoDB running locally, and an MQTT broker (e.g., mosquitto) on `tcp://localhost:1883` if testing MQTT features.
- Start backend (dev):
  - `mvn -f backend/pom.xml spring-boot:run`
  - Or package & run: `mvn -f backend/pom.xml clean package` then `java -jar backend/target/backend-0.0.1-SNAPSHOT.jar`
- Start frontend (dev):
  - `npm install` (once)
  - `npm run dev` (runs Vite). Set `VITE_WS_URL` to override the WS URL if needed (e.g. `VITE_WS_URL=ws://localhost:9090/ws`).
- Run backend tests: `mvn -f backend/pom.xml test` (project uses `spring-boot-starter-test`).
- Build frontend production artifact: `npm run build` (Vite).

5) Project-specific conventions & gotchas
- Docs sometimes refer to Socket.IO on port 9091 (`API_DOCUMENTATION.md`) but the server registers a native WebSocket on `/ws` at the backend HTTP port (9090). Follow the code in `WebSocketConfig.java` and `services/apiClient.ts` — they show the real runtime protocol.
- `application.properties` contains default MQTT and Mongo settings; environment variables can override values (e.g. `MONGO_URI`).
- WebSocket messages are small JSON envelopes with an `event` key — the frontend filters on `event` and distributes `data` to callbacks. When adding new real-time events, update both the backend emitter and `services/apiClient.ts` handlers.
- Avoid editing files under `target/` — they are build artifacts.

6) Useful files to inspect (examples)
- `API_DOCUMENTATION.md` — canonical REST examples and schemas.
- `backend/src/main/java/com/spectramonitor/config/MqttConfig.java` — how MQTT is configured and used.
- `backend/src/main/java/com/spectramonitor/config/WebSocketConfig.java` — WS handler registration and message size limits.
- `services/apiClient.ts` — client-side WS message envelope format, reconnect logic, and event names used by the UI.
- `backend/pom.xml` — Maven configuration and dependencies (Lombok, MongoDB, Paho MQTT client).

7) Safety & tests
- When adding endpoints that mutate data, keep responses consistent with existing schemas shown in `API_DOCUMENTATION.md`.
- If changes touch realtime event names, update both server emission and the `apiClient` listener; consider adding a small integration test that verifies WS JSON envelopes.

8) How to ask for help / review
- If unsure about intent for a change, reference the controller and model files you plan to modify and include a small example request/response or WS message.

---
If anything in these notes is unclear or incomplete, tell me which area to expand (backend build, WS/MQTT wiring, or frontend realtime). I can iterate on this doc.
