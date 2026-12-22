# RWAXVPN Control Plane API

Node.js/TypeScript backend for the RWAXVPN control plane.

## Prerequisites

- Node.js 20 LTS
- PostgreSQL 16
- Redis 7

## Development Setup

```bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env with your configuration
# - DATABASE_URL: PostgreSQL connection string
# - REDIS_URL: Redis connection string
# - JWT_SECRET: 32+ character random string
# - SYBIL_IP_HMAC_SECRET: 32+ character random string

# Run migrations
npx ts-node src/db/migrate.ts

# Seed initial data (Johannesburg node)
npx ts-node src/seed.ts

# Start development server
npm run dev
```

## Docker (Production)

```bash
# Build image
docker build -t rwaxvpn-api .

# Run container
docker run -d \
  -p 3000:3000 \
  -e DATABASE_URL=... \
  -e REDIS_URL=... \
  -e JWT_SECRET=... \
  -e SYBIL_IP_HMAC_SECRET=... \
  rwaxvpn-api
```

## API Endpoints

- `POST /v1/auth/register` - Register user
- `POST /v1/auth/verify-email` - Verify email
- `POST /v1/auth/login` - Login
- `POST /v1/auth/refresh` - Refresh tokens
- `POST /v1/auth/logout` - Logout (requires auth)
- `POST /v1/auth/password-reset/request` - Request password reset
- `POST /v1/auth/password-reset/confirm` - Confirm password reset

- `POST /v1/devices` - Register device (requires auth)
- `GET /v1/devices` - List devices (requires auth)
- `DELETE /v1/devices/:id` - Delete device (requires auth)

- `POST /v1/peers` - Provision peer (requires auth)
- `POST /v1/peers/:id/disconnect` - Disconnect peer (requires auth)
- `GET /v1/peers/status` - Get peer status (requires auth)

- `GET /v1/servers` - Get server catalogue (public)

- `GET /v1/account` - Get account info (requires auth)
- `GET /v1/account/export` - Export account data (POPIA) (requires auth)
- `DELETE /v1/account` - Delete account (POPIA) (requires auth)

- `GET /healthz` - Health check (public)

## WebSocket Agent Hub

The API exposes a WebSocket server on port 3001 for node agent connections.

### Authentication

```ws
wss://api.rwaxvpn.co.za/v1/agent/ws
Authorization: Bearer <node_token>
```

### Message Types

See `docs/design.md` for full protocol specification.

---

**Note:** This is a Phase 1 MVP. Phase 2 adds Paystack billing, Phase 3 adds iOS/Windows support.
