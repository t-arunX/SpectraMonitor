# Watchdog Maps Backend (Java Spring Boot)

## Overview
This repository contains a self‑hosted map backend built with **Spring Boot 3**. It provides REST endpoints for:
- Tile serving (`/tiles/{z}/{x}/{y}.png`)
- Forward geocoding (`/geocode?q=...`)
- Reverse geocoding (`/reverse?lat=...&lon=...`)
- Routing (`/route?start=lat,lon&end=lat,lon&mode=driving`)
- Health check (`/health`)

The backend runs alongside **Nominatim** (geocoding) and **OSRM** (routing) services via Docker Compose.

## Prerequisites
- Docker & Docker Compose (>= 2.0)
- Java 21 (for local development, not required when using the Docker image)

## Build & Run (Docker)
```bash
# From the project root
cd maps-backend-java
# Build the Docker image and start all services
docker compose up --build
```
The backend will be available at `http://localhost:8080`.

### Services
| Service | Port | Description |
|---------|------|-------------|
| `maps-backend` | 8080 | Spring Boot API |
| `nominatim` | 8081 (exposed) | OpenStreetMap Nominatim geocoder |
| `osrm` | 5000 | OSRM routing engine |

## Development (local)
```bash
# Build the jar
./mvnw clean package
# Run the application
java -jar target/maps-backend-java-0.1.0-SNAPSHOT.jar
```
The API will be reachable at `http://localhost:8080`.

## API Documentation
Swagger UI is available at `http://localhost:8080/swagger-ui.html` when the application is running.

## Configuration
Configuration is driven by `application.yml` (in `src/main/resources`). Environment variables can override settings, e.g.:
- `SPRING_PROFILES_ACTIVE=prod`
- `NOMINATIM_URL=http://nominatim:8080`
- `OSRM_URL=http://osrm:5000`

## Testing
Run unit tests with:
```bash
./mvnw test
```
Integration tests can be added to verify the endpoints against the Docker services.

## License
This project is licensed under the MIT License.
