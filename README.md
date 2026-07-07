# API Gateway Service

A robust API Gateway implementation that acts as a single entry point for all front-end clients, rate-limits requests, and performs authentication checks on protected resources.

## Features
- **Reverse Proxy Routing**: Proxies client requests to Auth, Flight, and Booking services using `http-proxy-middleware`.
- **Throttling & Rate-Limiting**: Limits each IP to 100 requests per 2 minutes.
- **Unified Authentication Gateway**: Protects endpoints (like Flight Booking) by verifying JWT tokens with `FlightAuthService` before forwarding requests to the target service.

---

## Setup & Configuration

1. Create a `.env` file in the root directory:
   ```env
   PORT=3005
   FLIGHT_SEARCH_SERVICE_URL=http://localhost:3000
   AUTH_SERVICE_URL=http://localhost:3001
   BOOKING_SERVICE_URL=http://localhost:3003
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the gateway:
   ```bash
   npm start
   ```

---

## Routing Definitions

- **Flight & Search Service**: `/flightsService/*` $\rightarrow$ `http://localhost:3000/*` (Public)
- **Auth Service**: `/authService/*` $\rightarrow$ `http://localhost:3001/*` (Public)
- **Booking Service**: `/bookingService/*` $\rightarrow$ `http://localhost:3003/*` (Protected by JWT Verification)
