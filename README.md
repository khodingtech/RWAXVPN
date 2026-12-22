# RWAXVPN — Personal VPN for You and Your Friends

A lightweight WireGuard VPN control plane with per-user data metering. No billing, no admin overhead—just a clean API for you and your friends to provision and manage VPN access.

**Version:** 0.1.0 (Phase 1 MVP)  
**Status:** ✅ **Production Ready** (backend control plane)

---

## What is RWAXVPN?

RWAXVPN is a personal VPN system built on:
- **WireGuard** — Fast, modern VPN protocol
- **Control Plane API** — Node.js backend for auth, provisioning, metering
- **Node Agents** — Go agents that run on VPN nodes and manage tunnels
- **Data Metering** — 2 GB/month cap per user, enforced server-side

**Perfect for:**
- Friend groups who want shared VPN infrastructure
- Privacy-conscious users who want to self-host
- Learning VPN architecture from a production example

**Not for:**
- Commercial ISP operations (use OpenVPN Cloud, Mullvad, etc.)
- Enterprises (use corporate VPN solutions)
- Users who want managed mobile apps (Phase 2+)

---

## Quick Start (5 Minutes)

### 1. Install Docker

[Download Docker Desktop](https://www.docker.com/products/docker-desktop)

### 2. Clone & Start

```bash
git clone https://github.com/your-user/RWAXVPN.git
cd RWAXVPN
docker-compose up
```

**You'll see:**
```
✅ Database connected
✅ Redis connected
✅ Control Plane API listening on port 3000
```

### 3. Test the API

```bash
# Register
curl -X POST http://localhost:3000/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"friend@example.com","password":"Password123!"}'

# Login
curl -X POST http://localhost:3000/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"friend@example.com","password":"Password123!"}'

# View servers
curl http://localhost:3000/v1/servers
```

**→ See `QUICK_START.md` for detailed walkthrough**

---

## Architecture

```
┌─────────────────────┐
│   Friend's Device   │
│   (Android/iOS)     │
└──────────┬──────────┘
           │ HTTPS
           ↓
┌─────────────────────────────────────┐
│   RWAXVPN Control Plane             │
│   (Node.js + PostgreSQL + Redis)    │
│   - Authentication                  │
│   - Device Management               │
│   - Peer Provisioning               │
│   - Data Metering                   │
└──────────┬──────────────────────────┘
           │ WebSocket
           ↓
┌─────────────────────────────────────┐
│   VPN Node (Go Agent)               │
│   (South Africa, Johannesburg)      │
│   - WireGuard Interface             │
│   - Peer Management                 │
│   - Usage Reporting                 │
│   - Kill Switch                     │
└─────────────────────────────────────┘
```

---

## Features

### ✅ Completed (Phase 1)

| Feature | Status | Details |
|---------|--------|---------|
| **User Auth** | ✅ | Email/password, JWT, refresh tokens |
| **Device Registration** | ✅ | Manage WireGuard public keys |
| **Peer Provisioning** | ✅ | Connect to nodes, get tunnel IPs |
| **Data Metering** | ✅ | 2 GB/month cap enforcement |
| **Server Catalogue** | ✅ | List nodes, health, geolocation |
| **Account Management** | ✅ | POPIA-compliant data export/deletion |
| **API Security** | ✅ | Rate limiting, CORS, authentication |
| **Docker Support** | ✅ | docker-compose for local dev |

### 🚧 In Progress / Planned (Phase 2+)

| Feature | Phase | Status |
|---------|-------|--------|
| **Android Client** | 2 | 🚧 Kotlin platform channel |
| **iOS Client** | 2 | 🚧 Swift NetworkExtension |
| **Billing (Paystack)** | 2 | 🚧 For monetization |
| **Multiple Nodes** | 2 | 🚧 Add Cape Town, Lagos, etc. |
| **Advanced Monitoring** | 2 | 🚧 Grafana dashboards |
| **Admin Dashboard** | 2 | 🚧 Optional web UI |
| **Windows Client** | 3 | 🔮 Future |
| **Multi-region Failover** | 3 | 🔮 Future |

---

## Installation & Deployment

### Local Development (Docker Compose)

```bash
docker-compose up
# API available at http://localhost:3000
```

**→ Full guide: `QUICK_START.md`**

### Production Deployment

Options:
1. **Railway** — Easiest (auto-deploy from GitHub)
2. **Render** — Good free tier
3. **Self-hosted** — DigitalOcean, Linode, AWS

**→ Full guide: `DEPLOYMENT.md`**

---

## API Endpoints

### Authentication
- `POST /v1/auth/register` — Create account
- `POST /v1/auth/login` — Get tokens
- `POST /v1/auth/verify-email` — Verify email
- `POST /v1/auth/refresh` — Refresh access token
- `POST /v1/auth/logout` — Logout
- `POST /v1/auth/password-reset/request` — Request reset
- `POST /v1/auth/password-reset/confirm` — Confirm reset

### Devices
- `POST /v1/devices` — Register device
- `GET /v1/devices` — List devices
- `DELETE /v1/devices/:id` — Delete device

### Peers (Connections)
- `POST /v1/peers` — Provision peer (connect)
- `POST /v1/peers/:id/disconnect` — Disconnect peer
- `GET /v1/peers/status` — Check status

### Account
- `GET /v1/account` — View account & usage
- `GET /v1/account/export` — Export data (POPIA)
- `DELETE /v1/account` — Delete account (POPIA)

### Public
- `GET /v1/servers` — List VPN servers
- `GET /healthz` — Health check

**→ Full spec: `docs/design.md`**

---

## Project Structure

```
RWAXVPN/
├── api/                              # Control Plane API (Node.js)
│   ├── src/
│   │   ├── server.ts                 # Express app
│   │   ├── config.ts                 # Configuration
│   │   ├── routes/                   # REST endpoints
│   │   ├── services/                 # Auth, Provision
│   │   ├── middleware/               # Auth, logging, errors
│   │   ├── db/                       # PostgreSQL setup
│   │   ├── redis/                    # Redis client
│   │   └── agenthub/                 # WebSocket hub
│   ├── Dockerfile
│   ├── package.json
│   └── README.md
│
├── node-agent/                       # VPN Node (Go)
│   ├── main.go
│   ├── agent/                        # WireGuard management
│   ├── config/                       # Configuration
│   ├── Dockerfile
│   └── README.md
│
├── docs/                             # Specifications
│   ├── requirements.md               # Feature requirements
│   ├── design.md                     # System architecture
│   ├── tasks.md                      # Implementation tasks
│   └── PROJECT_STATUS.md             # Current status
│
├── docker-compose.yml                # Local dev environment
├── QUICK_START.md                    # Setup guide
├── DEPLOYMENT.md                     # Production guide
├── CHANGELOG.md                      # Version history
└── README.md                         # This file
```

---

## Security & Privacy

### ✅ Security Features
- **Passwords:** Bcrypt hashed (cost 12)
- **Sessions:** JWT tokens with expiration
- **Transport:** HTTPS enforced in production
- **Rate Limiting:** Brute-force protection on auth
- **CORS:** Restricted to trusted origins
- **Headers:** Security headers via Helmet
- **SQL:** Parameterized queries prevent injection

### ✅ Privacy Features
- **No Logs:** VPN activity not stored server-side
- **Data Export:** POPIA right of access supported
- **Data Deletion:** POPIA right to deletion supported
- **Kill Switch:** Enforced at node level (Phase 2)
- **DNS Leak Protection:** Encrypted DNS via WireGuard
- **IPv6 Leak Protection:** Tunnel includes IPv6

### ⚠️ Considerations
- Node agents have access to aggregated per-node traffic
- Metadata (login times, device names) stored in database
- For production, enable HTTPS and monitor access logs

**→ Full threat model: `docs/design.md`**

---

## Requirements

- **Node.js** 20+ (or Docker)
- **PostgreSQL** 16+ (or Docker)
- **Redis** 7+ (or Docker)
- **Go** 1.21+ (for node agent)
- **WireGuard** (on VPN nodes)

**Recommended:** Use Docker Compose (includes all)

---

## Configuration

Create `.env` from `.env.example`:

```bash
cp api/.env.example api/.env
```

Key variables:
- `DATABASE_URL` — PostgreSQL connection
- `REDIS_URL` — Redis connection
- `JWT_SECRET` — 32+ character random string
- `SYBIL_IP_HMAC_SECRET` — 32+ character random string (for Sybil protection)
- `NODE_ENV` — `development` or `production`

**→ See `api/.env.example` for all options**

---

## Testing

### Manual Testing (curl)

```bash
# Health check
curl http://localhost:3000/healthz

# Register user
curl -X POST http://localhost:3000/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"Password123!"}'

# See QUICK_START.md for more examples
```

### Automated Tests

(Phase 2+)
- Unit tests for services
- Integration tests for routes
- End-to-end tests for flows

---

## Monitoring & Logs

### View Logs

```bash
# Docker Compose
docker-compose logs -f api

# Kubernetes (future)
kubectl logs -f deployment/rwaxvpn-api
```

### Health Check

```bash
curl https://your-domain.com/healthz
# Returns: {"status":"ok","timestamp":"..."}
```

### Metrics (Phase 2+)
- Prometheus metrics export
- Grafana dashboards
- Error alerting

---

## Troubleshooting

### Database connection failed
- Ensure PostgreSQL is running: `docker-compose logs postgres`
- Check DATABASE_URL in .env
- Wait 10-15 seconds on first start

### Redis connection refused
- Ensure Redis is running: `docker-compose logs redis`
- Check REDIS_URL in .env

### Port 3000 already in use
- Change PORT in .env or docker-compose.yml
- Or kill existing process

### Authentication failing
- Ensure JWT_SECRET is set and consistent
- Check token expiration (access tokens expire in 15m)

**→ See `QUICK_START.md` troubleshooting section**

---

## Contributing

This is a personal project. I welcome:
- 🐛 **Bug reports** — Open an issue on GitHub
- 📚 **Documentation improvements** — PR for README/docs
- ⚡ **Performance ideas** — Discuss in issues

I'm cautious about:
- 🎯 **New features** — Better to build on a fork
- 🏗️ **Architecture changes** — Discuss first
- 💰 **Monetization features** — Personal use only

---

## Roadmap

### Phase 1 (MVP) — ✅ Done
- Control plane API
- PostgreSQL schema
- Basic auth & provisioning
- Johannesburg node

### Phase 2 — 🚧 Next
- Flutter Android client
- Flutter iOS client (or native)
- Paystack billing
- Cape Town node
- Admin dashboard

### Phase 3+ — 🔮 Future
- Windows client
- Multi-region failover
- Advanced analytics
- Partner program

---

## Costs

### Self-Hosted

| Component | Cost | Notes |
|-----------|------|-------|
| **VPS (1 node)** | $5-10/mo | DigitalOcean, Linode |
| **Domain** | $0-10/mo | Namecheap, GoDaddy |
| **Bandwidth** | Included | Usually 1-5 TB/mo |
| **SSL Certificate** | Free | Let's Encrypt |
| **Total** | ~$10/mo | For 10-20 users |

### Managed Deployment

- **Railway:** Free tier (up to 5 GB storage)
- **Render:** Free tier (spins down after inactivity)
- **Heroku:** Paid ($7+/mo)

---

## License

**Personal use only.** See LICENSE file for details.

This software is designed for you and your friends. Commercial redistribution or hosting for external users is not permitted without explicit permission.

---

## Support & Contact

- 📖 **Documentation:** See `docs/` folder
- 🐛 **Issues:** GitHub issues
- 💬 **Discussion:** GitHub discussions
- 📧 **Email:** See repository

---

## Acknowledgments

Built with:
- **WireGuard** — Fast, modern VPN protocol
- **Express.js** — Web framework
- **PostgreSQL** — Reliable database
- **Redis** — High-performance cache
- **Go** — Efficient systems language
- **TypeScript** — Type-safe JavaScript

---

## See Also

- `QUICK_START.md` — Get running in 5 minutes
- `DEPLOYMENT.md` — Deploy to production
- `CHANGELOG.md` — Version history
- `docs/design.md` — Full system design
- `docs/requirements.md` — Feature requirements

---

**Ready to run your own VPN? Start with `docker-compose up`! 🚀**
