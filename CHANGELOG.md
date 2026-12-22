# RWAXVPN Changelog

## [0.1.0] — 2026-12-21

### Initial Release (MVP Phase 1)

#### ✨ Features
- **User Authentication**
  - Email/password registration
  - JWT-based login with refresh tokens
  - Email verification workflow
  - Password reset flow
  - Account deletion (POPIA compliance)

- **Device Management**
  - Register WireGuard devices
  - List devices
  - Delete devices
  - Per-user device limit (1 for Phase 1)

- **Peer Provisioning**
  - Provision peers (connect to node)
  - Remove peers (disconnect)
  - Per-peer status tracking

- **Server Catalogue**
  - List available VPN nodes
  - View node health & load
  - Geographic filtering (Johannesburg included)

- **Data Metering**
  - Monthly usage tracking (2 GB cap for free tier)
  - Aggregate bytes per device/node/month
  - Cap enforcement on peer provisioning

- **Control Plane API**
  - 11 REST endpoints
  - WebSocket agent hub for node communication
  - Comprehensive error handling
  - Rate limiting (100/10min global, 5/15min on auth)
  - Security middleware (Helmet, CORS, authentication)

#### 🔧 Technical Details
- **Backend:** Node.js 20 LTS + TypeScript + Express
- **Database:** PostgreSQL 16 with migrations
- **Cache:** Redis 7 for session/rate limit tracking
- **Security:** bcrypt password hashing, JWT tokens, rate limiting
- **Deployment:** Docker/Docker Compose ready
- **Code Quality:** Zod validation, error handling, logging

#### 📦 Package Contents
```
api/                          # Main control plane API
├── src/
│   ├── server.ts             # Express app setup
│   ├── config.ts             # Configuration validation
│   ├── routes/               # REST endpoints
│   ├── services/             # Business logic
│   ├── middleware/           # Auth, logging, error handling
│   ├── db/                   # Database setup & migrations
│   ├── redis/                # Redis client
│   └── agenthub/             # WebSocket agent hub
├── package.json
├── Dockerfile                # Production image
└── README.md

docker-compose.yml            # Local dev environment
QUICK_START.md               # Setup guide for friends
DEPLOYMENT.md                # Production deployment guide
docs/                        # Specifications
└── design.md, requirements.md, tasks.md

node-agent/                  # VPN node agent (Go, Phase 1 skeleton)
app/                         # Mobile client placeholder (Phase 2+)
```

#### 🐛 Known Limitations
- **Phase 1 only:** Android/iOS clients not yet implemented
- **Single node:** Only Johannesburg node included
- **Email:** Placeholder implementation (not actually sending)
- **Monitoring:** No metrics/alerting (Phase 2+)
- **Logging:** Console-only, not persisted
- **Admin dashboard:** Not included (Phase 2+)

#### 🔐 Security Considerations
- ✅ Passwords hashed with bcrypt (cost 12)
- ✅ JWTs signed with 32+ character secret
- ✅ Rate limiting enabled (brute-force protection)
- ✅ CORS restricted (configurable)
- ✅ Helmet enabled (security headers)
- ✅ SQL injection protected (parameterized queries)
- ⚠️ HTTPS required for production (enforced via reverse proxy)
- ⚠️ Secrets must be in .env, never committed

#### 🚀 Getting Started
1. `docker-compose up` — Starts all services
2. See `QUICK_START.md` — API testing guide
3. See `DEPLOYMENT.md` — Production deployment

#### 📋 Next Steps (Phase 2)
- Build Flutter Android client
- Build Flutter iOS client
- Add Paystack billing integration
- Implement nftables rules in Go agent
- End-to-end leak testing
- Cape Town node addition
- Admin dashboard (optional)

---

## Migration Path

### From 0.1.0 → 1.0.0 (Phase 2)
- Mobile client release
- Production node network
- Billing system
- Advanced monitoring

### From 1.0.0 → 2.0.0 (Phase 3)
- Multi-region failover
- Advanced analytics
- Partner program
- Enterprise features

---

## Contributing

This is a personal project. Contributions limited to:
- Bug reports (via GitHub issues)
- Documentation improvements
- Performance optimizations

Feature requests evaluated case-by-case.

---

## License

Personal use only. See LICENSE file.

