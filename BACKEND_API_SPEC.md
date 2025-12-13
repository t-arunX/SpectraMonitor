# Watchdog Backend API Specification

**Version:** 1.0.0
**Base URL:** `/api/v1`

## 1. Authentication

### POST `/auth/register`
Registers a new user.
- **Request:**
  ```json
  {
    "email": "user@example.com",
    "password": "securepassword",
    "fullName": "John Doe",
    "orgName": "My Company"
  }
  ```
- **Response:**
  ```json
  {
    "token": "jwt_token",
    "user": { "id": "u1", "email": "user@example.com", "role": "admin" }
  }
  ```

### POST `/auth/login`
Logs in a user.
- **Request:**
  ```json
  {
    "email": "user@example.com",
    "password": "securepassword"
  }
  ```
- **Response:** (Same as register)

### POST `/auth/sendVerificationEmail`
Resends verification email.
- **Headers:** `Authorization: Bearer <token>`

### GET `/auth/verifyEmail`
Verifies email token.
- **Query:** `?token=abc12345`

### POST `/auth/oauth/{provider}/start`
Initiates OAuth flow.
- **Path Params:** `provider` (google, github)
- **Response:** `{ "url": "https://accounts.google.com/..." }`

## 2. Telemetry (Ingestion)

### POST `/ingest/logs`
Batch upload logs.
- **Headers:** `Authorization: Bearer <sdk_key>`
- **Request:**
  ```json
  {
    "sessionId": "s1",
    "logs": [
      {
        "timestamp": "2023-10-27T10:00:00Z",
        "level": "INFO",
        "message": "App started",
        "metadata": { "screen": "Home" }
      }
    ]
  }
  ```

### POST `/ingest/analytics`
Batch upload analytics events.
- **Request:**
  ```json
  {
    "sessionId": "s1",
    "events": [
      {
        "name": "button_click",
        "timestamp": "...",
        "properties": { "id": "login_btn" }
      }
    ]
  }
  ```

## 3. Sessions

### GET `/sessions`
List sessions for a project.
- **Query:** `?page=1&limit=20`

### GET `/sessions/{id}`
Get session details.

### GET `/sessions/{id}/timeline`
Get timeline events for a session.

## 4. Live Logs (WebSocket)

**Endpoint:** `wss://api.watchdog.io/live/logs`
- **Protocol:** Socket.IO or Raw WebSocket
- **Events:**
  - `subscribe`: `{ "projectId": "p1" }`
  - `log_entry`: Stream of log objects.

## 5. Billing

### GET `/billing/plan`
Get current subscription plan.

### POST `/billing/checkout`
Create a Stripe checkout session.

## 6. Audit Logs

### GET `/audit`
List audit logs.
- **Query:** `?userId=u1&action=login&startDate=...`
- **Response:**
  ```json
  {
    "data": [
      {
        "id": "a1",
        "action": "login",
        "actorId": "u1",
        "timestamp": "...",
        "details": { "ip": "1.2.3.4" }
      }
    ]
  }
  ```

## 7. Admin

### GET `/admin/users`
List all platform users.

### POST `/admin/users/{id}/ban`
Ban a user.
