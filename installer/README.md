# RWAXVPN — One-Click Setup

**Just install and run. No configuration needed.**

## Quick Start (All Platforms)

### Windows
```cmd
cd installer
setup.bat
```

### macOS/Linux
```bash
cd installer
chmod +x setup.sh
./setup.sh
```

That's it! The script will:
1. Check Docker is installed
2. Build all services (API, PostgreSQL, Redis, Node Agent)
3. Start everything automatically
4. Run database migrations
5. Seed the Johannesburg node

## What Gets Installed

| Component | Port | Purpose |
|---|---|---|
| Control Plane API | 3000 | REST API endpoints |
| Agent WebSocket | 3001 | Node agent connections |
| Node Agent (UDP) | 51820 | WireGuard traffic |
| PostgreSQL | 5432 | Database (internal) |
| Redis | 6379 | Cache/Rate limiting (internal) |

## Access URLs

- **API:** http://localhost:3000
- **Health Check:** http://localhost:3000/healthz
- **WebSocket:** ws://localhost:3001

## Managing the Service

```bash
# View logs
docker-compose logs -f

# Stop the service
cd /path/to/RWAXVPN
docker-compose down

# Restart
docker-compose restart
```

## Building the Client App

The API and Node Agent run on your laptop. You'll still need the mobile client:

```bash
# Build Android APK
cd app
flutter build apk

# Install on your Android device
adb install app/build/app/outputs/apk/release/app-release.apk
```

## Architecture

```
┌────────────────────────────────────────┐
│        Your Laptop/Desktop             │
│                                        │
│  ┌────────────────────────────────┐   │
│  │  Docker Container              │   │
│  │  ┌─────────────┐               │   │
│  │  │ Node Agent  │  (wg0: 51820) │   │
│  │  └─────────────┘               │   │
│  │         │                       │   │
│  │  ┌─────────────┐               │   │
│  │  │  Control    │  (HTTP 3000)  │   │
│  │  │  Plane API  │  (WS  3001)   │   │
│  │  └─────────────┘               │   │
│  └────────────────────────────────┘   │
└────────────────────────────────────────┘
         │
         │  WireGuard UDP
         ▼
┌────────────────────────────────────────┐
│       Android/iOS Device               │
│  ┌────────────────────────────────┐   │
│  │  RWAXVPN App                   │   │
│  │  - One-tap connect             │   │
│  │  - Data meter                  │   │
│  │  - Kill switch                 │   │
│  └────────────────────────────────┘   │
└────────────────────────────────────────┘
```

## Troubleshooting

**"Docker is not running"**
- Install Docker Desktop: https://www.docker.com/products/docker-desktop/

**"Port already in use"**
```bash
# Stop any existing Docker containers
docker-compose down
```

**"Migration failed"**
```bash
# Reset database
docker-compose down -v
docker-compose up -d
# Wait 10s, then run migrations again
docker-compose exec api npx ts-node src/db/migrate.ts
```

## Advanced: Manual Setup

If you prefer to run components manually:

```bash
# Start PostgreSQL
docker run -d --name rwaxvpn-db -e POSTGRES_PASSWORD=secret -p 5432:5432 postgres:16

# Start Redis
docker run -d --name rwaxvpn-redis -p 6379:6379 redis:7

# Run API manually
cd api
npm install
cp .env.example .env
npm run dev

# Run Node Agent manually
cd node-agent
go run main.go
```

---

**Support:** If you have issues, check `docker-compose logs` for error messages.
