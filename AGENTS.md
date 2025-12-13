# Watchdog Agents Guidelines

This file establishes the coding standards and architectural guidelines for the Watchdog platform.

## 1. Codebase Structure
- **watchdog_sdk/**: The Flutter SDK for mobile clients.
- **watchdog_admin/**: The Flutter Admin App.
- **frontend/** (Watchdog Console): The React Web Console.
- **backend/**: The server-side implementation (Java).

## 2. Coding Standards
- **Flutter**:
  - Use `riverpod` or `provider` for state management if needed, but simple `ChangeNotifier` is acceptable for this scope.
  - Follow strict linting rules.
  - Prefer composition over inheritance.
- **React**:
  - Use Functional Components with Hooks.
  - Use TypeScript for all new files.
  - Use `lucide-react` for icons.
  - Use `recharts` for data visualization.

## 3. Telemetry Protocol
- All telemetry (logs, analytics) must include `sessionId` and `timestamp`.
- Logs must be batched on the client side before sending to reduce network overhead.
- Live Logs should degrade gracefully if the WebSocket connection fails.

## 4. Security
- API Keys should never be hardcoded in the frontend/SDK.
- Auth tokens must be stored securely (Keychain/Keystore on mobile, HttpOnly cookies or secure storage on web).

## 5. UI/UX
- Follow **Material 3** guidelines for Flutter apps.
- Follow the existing design system (Tailwind CSS) for the React Console.
- Ensure all "dummy" placeholders are replaced with real data bindings.
