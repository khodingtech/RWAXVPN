# RWAXVPN — Quick Start Guide

This guide walks you through setting up the VPN backend locally so you and your friends can test the control plane.

## Prerequisites

- **Docker & Docker Compose** installed ([Get Docker](https://docs.docker.com/get-docker/))
- **Git** installed
- 10-15 minutes of setup time

## Step 1: Clone the Repository

```bash
git clone <repository-url>
cd RWAXVPN
```

## Step 2: Start the Backend

```bash
docker-compose up
```

This starts:
- **PostgreSQL** (database on port 5432)
- **Redis** (cache on port 6379)
- **API Server** (on port 3000)
- **Agent WebSocket** (on port 3001)

You'll see output like:
```
✅ Database connected
✅ Redis connected
✅ Control Plane API listening on port 3000
```

**Keep this terminal open.** The API stays running while this window is active.

## Step 3: Test the API

Open a **new terminal** and try these commands:

### Register a New User

```bash
curl -X POST http://localhost:3000/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "friend@example.com",
    "password": "SecurePassword123!"
  }'
```

**Response (example):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "friend@example.com",
  "email_verified": false,
  "created_at": "2026-12-21T10:30:00.000Z"
}
```

### Login

```bash
curl -X POST http://localhost:3000/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "friend@example.com",
    "password": "SecurePassword123!"
  }'
```

**Response (example):**
```json
{
  "access_token": "eyJhbGc...",
  "refresh_token": "eyJhbGc..."
}
```

Save the `access_token` — you'll use it next.

### Register a Device

Replace `<TOKEN>` with the access token from login:

```bash
curl -X POST http://localhost:3000/v1/devices \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{
    "name": "My Phone",
    "platform": "android",
    "public_key": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA="
  }'
```

**Response (example):**
```json
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "name": "My Phone",
  "platform": "android",
  "created_at": "2026-12-21T10:31:00.000Z"
}
```

### View Available Servers

```bash
curl http://localhost:3000/v1/servers
```

**Response (example):**
```json
[
  {
    "id": "770e8400-e29b-41d4-a716-446655440002",
    "name": "jhb-01",
    "country": "South Africa",
    "city": "Johannesburg",
    "lat": -26.2041,
    "lng": 28.0473,
    "load_pct": 0,
    "health": "healthy"
  }
]
```

## Step 4: Stop the Server

Press **Ctrl+C** in the terminal where `docker-compose up` is running.

To clean up containers:
```bash
docker-compose down
```

To clean up containers AND delete database:
```bash
docker-compose down -v
```

## Troubleshooting

### "Port already in use"

If you see `bind: address already in use`, another process is using port 3000 or 5432.

**Option 1: Stop conflicting services**
```bash
# macOS
lsof -ti:3000 | xargs kill -9

# Linux
fuser -k 3000/tcp

# Windows (PowerShell)
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process
```

**Option 2: Use different ports**

Edit `docker-compose.yml`:
```yaml
ports:
  - "3010:3000"  # Map to 3010 instead
```

### "Database connection failed"

Wait 10-15 seconds for PostgreSQL to fully start. If it still fails:

```bash
docker-compose logs postgres
```

### "Redis connection refused"

Same as above — Redis takes a moment to start. Wait a few seconds and retry.

## What's Running

| Service | Port | Purpose |
|---------|------|---------|
| **API** | 3000 | Main VPN control plane |
| **Agent Hub** | 3001 | WebSocket for node agents |
| **PostgreSQL** | 5432 | User/device/peer database |
| **Redis** | 6379 | Session cache & rate limiting |

## Next Steps

1. **Share the endpoint** with friends: `http://localhost:3000`
   - Only accessible from your machine (localhost)
   - To allow external access, expose via ngrok or similar

2. **Deploy to production**:
   - Change JWT_SECRET and SYBIL_IP_HMAC_SECRET to random 32-character strings
   - Use environment-specific database credentials
   - Enable HTTPS (reverse proxy)

3. **Build the mobile client** (Phase 2):
   - Android: Flutter + Kotlin platform channel + WireGuard
   - iOS: Flutter + Swift + NetworkExtension

## Need Help?

Check the logs:
```bash
docker-compose logs -f api
docker-compose logs -f postgres
```

See `docs/design.md` for full API specification and `docs/requirements.md` for feature details.

