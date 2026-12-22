# RWAXVPN Control Plane API

Node.js/TypeScript backend for the RWAXVPN personal VPN control plane.

**Version:** 0.1.0  
**Status:** Production Ready (Phase 1 MVP)

## Overview

The Control Plane API manages:
- **User accounts** — Registration, authentication, account management
- **Device provisioning** — WireGuard public key management
- **Peer connections** — Allocate tunnel IPs, track active connections
- **Data metering** — 2 GB/month cap enforcement
- **Node communication** — WebSocket hub for agent connections

**Use this for:**
- Running the backend server
- Deploying to production
- Understanding the API architecture
- Developing clients (mobile, desktop, web)

## Prerequisites

**Using Docker (Recommended):**
- Docker & Docker Compose
- 10 minutes to get running

**Local Development:**
- Node.js 20 LTS
- PostgreSQL 16
- Redis 7

## Quick Start (Docker)

From the project root:

```bash
docker-compose up
```

The API starts on `http://localhost:3000` with PostgreSQL and Redis running.

**See `QUICK_START.md` in the root for full walkthrough.**

## Development Setup (Local)

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template
cp .env.example .env

# 3. Edit .env with your database/Redis URLs
nano .env

# 4. Run migrations
npx ts-node src/db/migrate.ts

# 5. Seed initial data (Johannesburg node)
npx ts-node src/seed.ts

# 6. Start dev server (auto-reloads on code changes)
npm run dev
```

The API will start on port 3000 and log connection details.

## Environment Variables

Required:
- `DATABASE_URL` — PostgreSQL: `postgresql://user:pass@host:5432/dbname`
- `REDIS_URL` — Redis: `redis://host:6379`
- `JWT_SECRET` — 32+ character random string (generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
- `SYBIL_IP_HMAC_SECRET` — 32+ character random string (same generation)

Optional:
- `NODE_ENV` — `development` (default) or `production`
- `PORT` — Server port (default 3000)
- `CORS_ORIGIN` — CORS allowed origins (default `*`)
- `AGENT_WS_URL` — Agent WebSocket URL (default `ws://localhost:3001`)

**See `.env.example` for all options.**

## API Endpoints

### Authentication (Public)
```
POST   /v1/auth/register              — Create account
POST   /v1/auth/verify-email          — Verify email
POST   /v1/auth/login                 — Get tokens
POST   /v1/auth/refresh               — Refresh access token
POST   /v1/auth/logout                — Logout (requires auth)
POST   /v1/auth/password-reset/request — Request password reset
POST   /v1/auth/password-reset/confirm — Confirm password reset
```

### Devices (Requires Auth)
```
POST   /v1/devices                    — Register WireGuard device
GET    /v1/devices                    — List your devices
DELETE /v1/devices/:id                — Delete device
```

### Peers (Requires Auth)
```
POST   /v1/peers                      — Provision peer (connect to node)
POST   /v1/peers/:id/disconnect       — Disconnect peer
GET    /v1/peers/status               — Check peer status
```

### Servers (Public)
```
GET    /v1/servers                    — List available VPN nodes
```

### Account (Requires Auth)
```
GET    /v1/account                    — View account & usage
GET    /v1/account/export             — Export data (POPIA)
DELETE /v1/account                    — Delete account (POPIA)
```

### Health (Public)
```
GET    /healthz                       — Health check
```

**Full API specification: `docs/design.md`**

## Project Structure

```
src/
├── server.ts                 # Express app setup
├── config.ts                 # Configuration loading & validation
│
├── routes/
│   ├── index.ts              # Route registration
│   ├── auth.ts               # Authentication endpoints
│   ├── devices.ts            # Device management
│   ├── peers.ts              # Peer provisioning
│   ├── account.ts            # Account & POPIA
│   └── catalogue.ts          # Server listing
│
├── services/
│   ├── AuthService.ts        # Authentication logic
│   └── ProvisionService.ts   # Peer provisioning logic
│
├── middleware/
│   ├── authenticate.ts       # JWT verification
│   ├── logger.ts             # Request logging
│   └── errorHandler.ts       # Error responses
│
├── db/
│   ├── pool.ts               # PostgreSQL connection pool
│   ├── migrate.ts            # Migration runner
│   └── migrations/
│       └── 001_initial_schema.sql  # Initial schema
│
├── redis/
│   └── client.ts             # Redis connection
│
└── agenthub/
    └── AgentHub.ts           # WebSocket hub for agents
```

## Building & Running

### Development

```bash
npm run dev
```

Starts with auto-reload on file changes.

### Production Build

```bash
npm run build
npm start
```

Compiles TypeScript to `dist/` and runs the compiled code.

### Docker

```bash
docker build -t rwaxvpn-api .
docker run -p 3000:3000 \
  -e DATABASE_URL=postgresql://... \
  -e REDIS_URL=redis://... \
  -e JWT_SECRET=... \
  -e SYBIL_IP_HMAC_SECRET=... \
  rwaxvpn-api
```

## Testing the API

### Manual Testing (curl)

```bash
# Health check
curl http://localhost:3000/healthz

# Register user
curl -X POST http://localhost:3000/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "friend@example.com",
    "password": "Password123!"
  }'

# Login
curl -X POST http://localhost:3000/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "friend@example.com",
    "password": "Password123!"
  }'
# Save the access_token from response

# List servers
curl http://localhost:3000/v1/servers

# Register device (replace TOKEN with access_token)
curl -X POST http://localhost:3000/v1/devices \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "name": "My Phone",
    "platform": "android",
    "public_key": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA="
  }'
```

**See `QUICK_START.md` for more examples.**

### Automated Tests

(Phase 2+)
- Unit tests for services
- Integration tests for routes
- End-to-end tests for flows

## Troubleshooting

### Database Connection Error

```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solution:**
- Ensure PostgreSQL is running
- Check DATABASE_URL is correct
- Wait 10-15 seconds on first start (DB takes time to initialize)

### Redis Connection Error

```
Error: redis connection refused
```

**Solution:**
- Ensure Redis is running
- Check REDIS_URL is correct

### JWT Secret Not Set

```
Configuration validation failed: JWT_SECRET is required
```

**Solution:**
- Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- Add to `.env`: `JWT_SECRET=<generated-value>`
- Restart the server

### Port Already in Use

```
Error: listen EADDRINUSE :::3000
```

**Solution:**
- Change PORT in `.env` or docker-compose.yml
- Or kill existing process

## Deployment

### Quick Deployment Options

1. **Railway** — Easiest (auto-deploy from GitHub)
   ```bash
   # Connect repo to Railway
   # Set env vars in Railway dashboard
   # Auto-deploys on git push
   ```

2. **Render** — Good free tier
   ```bash
   # Create PostgreSQL and Redis on Render
   # Deploy API service
   # Set env vars in Render dashboard
   ```

3. **Self-Hosted** — Full control
   ```bash
   # VPS: DigitalOcean ($5-10/mo)
   # Install Docker, run docker-compose.yml
   # Setup Nginx + Let's Encrypt for HTTPS
   ```

**Full deployment guide: `DEPLOYMENT.md` in project root**

## Security Checklist

- [ ] Generated random JWT_SECRET (32+ chars)
- [ ] Generated random SYBIL_IP_HMAC_SECRET (32+ chars)
- [ ] Database credentials changed from defaults
- [ ] PostgreSQL backups configured
- [ ] SSL/TLS certificate installed (production)
- [ ] CORS restricted to trusted origins
- [ ] Rate limiting enabled
- [ ] Secrets stored in .env (never committed)
- [ ] Logs monitored for errors
- [ ] Database connection pool sized appropriately

## Performance Tuning

### Database Connection Pool
```typescript
// In db/pool.ts
const pool = new Pool({
  max: 20,              // Adjust based on users
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});
```

### Redis Configuration
- For production: Enable Redis persistence (`save` in redis.conf)
- Use Redis Sentinel for high availability (Phase 2+)

### Rate Limiting
Current defaults:
- Global: 100 requests/10 minutes per IP
- Auth endpoints: 5 requests/15 minutes per IP

Adjust in `server.ts` based on user load.

## Monitoring

### Logs

```bash
# Docker Compose
docker-compose logs -f api

# Direct
npm run dev 2>&1 | tee logs.txt
```

### Health Check

```bash
curl http://localhost:3000/healthz
# Returns: {"status":"ok","timestamp":"2026-12-21T..."}
```

### Metrics (Phase 2+)
- Prometheus metrics export
- Grafana dashboards
- Error tracking (Sentry)

## Architecture

### Request Flow

```
Client Request
    ↓
Rate Limiter
    ↓
Logger (middleware)
    ↓
Router (find endpoint)
    ↓
Authenticate (if needed)
    ↓
Request Handler
    ↓
Database/Redis (if needed)
    ↓
Response
    ↓
Error Handler (if error)
```

### Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| **TypeScript** | Type safety, better IDE support |
| **Zod validation** | Schema validation, good errors |
| **PostgreSQL** | ACID compliance, geospatial data |
| **Redis** | Fast session/cache layer |
| **WebSocket** | Real-time agent communication |
| **Bcrypt hashing** | Strong password security |
| **JWT tokens** | Stateless auth, easier scaling |

## Next Steps

### Phase 1 (MVP)
- ✅ Control Plane API
- ✅ Database schema
- ✅ Authentication
- 🚧 Test with Go agent

### Phase 2
- 📱 Build Flutter clients (Android/iOS)
- 💰 Add Paystack billing
- 🗺️ Add more nodes
- 📊 Add dashboards

### Phase 3+
- 🔄 Multi-region failover
- 📈 Advanced analytics
- 🤝 Partner program

## Support

**Questions?**
- 📖 Check `docs/design.md` for full spec
- 🐛 GitHub Issues for bugs
- 💬 GitHub Discussions for ideas

**Having issues?**
- Check logs: `docker-compose logs api`
- Run health check: `curl localhost:3000/healthz`
- See Troubleshooting section above

## License

Personal use only. See LICENSE file.

---

**Ready to run?** Start with `docker-compose up` from the project root!
