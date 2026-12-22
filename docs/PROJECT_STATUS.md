# RWAXVPN — Project Status

**Last updated:** 2025-07-16  
**For:** Personal use (you + friends)  
**Current phase:** Phase 1 (MVP) — development started

---

## ✅ COMPLETED

### Specifications

| Document | Status | Notes |
|---|---|---|
| `docs/requirements.md` | ✅ APPROVED v4 | Personal use — no billing, no admin, no staff |
| `docs/design.md` | ✅ DRAFT v2 | Phase 1 fully detailed |
| `docs/tasks.md` | ✅ DRAFT v1 | Phase 1 tasks |
| `docs/PROJECT_STATUS.md` | ✅ This file | Current project status |

### Control Plane API (`/api`)

| Component | Files | Status |
|---|---|---|
| Server | `src/server.ts` | ✅ |
| Config | `src/config.ts` | ✅ |
| DB Pool | `src/db/pool.ts` | ✅ |
| Redis Client | `src/redis/client.ts` | ✅ |
| Auth Service | `src/services/AuthService.ts` | ✅ |
| Metering Service | `src/services/MeteringService.ts` | ✅ |
| Provision Service | `src/services/ProvisionService.ts` | ✅ |
| Agent Hub | `src/agenthub/AgentHub.ts` | ✅ |
| Middleware (auth, logger, error) | `src/middleware/` | ✅ |
| Routes (auth, devices, peers, catalogue) | `src/routes/` | ✅ |
| Migrations | `src/db/migrations/001_initial_schema.sql` | ✅ |
| Seed script | `src/seed.ts` | ✅ |
| Docker | `Dockerfile`, `README.md` | ✅ |

### Node Agent (`/node-agent`)

| Component | Files | Status |
|---|---|---|
| Main | `main.go` | ✅ |
| Config | `config/config.go` | ✅ |
| Agent Core | `agent/agent.go` | ✅ |
| Dependencies | `go.mod` | ✅ |
| Docker | `Dockerfile`, `README.md` | ✅ |

### Documentation

| Document | Status |
|---|---|
| `README.md` (project root) | ✅ |
| `docs/requirements.md` | ✅ |
| `docs/design.md` | ✅ |
| `docs/tasks.md` | ✅ |

---

## 🚧 IN PROGRESS

| Component | Current State | Next Step |
|---|---|---|
| Flutter Android Client | ❌ Not started | Platform channel + wireguard-android |
| Admin Dashboard | ❌ Not started | Optional (Phase 2+) |
| Terraform/Ansible | ❌ Not started | Node bootstrap automation |

---

## 📋 SUGGESTED NEXT ACTIONS

### Short-term (Phase 1)

1. Set up PostgreSQL and Redis (docker-compose)
2. Run migrations: `npx ts-node src/db/migrate.ts`
3. Seed the node: `npx ts-node src/seed.ts`
4. Create Flutter Android client with Kotlin platform channel
5. Implement nftables rule generation in Go
6. Connect agent to control plane end-to-end
7. Run leak tests (DNS, IPv6, kill switch, WebRTC)

### Optional (Phase 2)

1. Add Cape Town node (Ansible playbook)
2. Optional admin dashboard if you want one

---

## 🔑 KEY TECHNICAL DECISIONS

| Decision | Rationale |
|---|---|
| **Outbound WebSocket from agent** | Nodes expose only WireGuard UDP port |
| **Idle expiry: 10 minutes** | Balances resource cleanup |
| **Metering: 2 GB cap per calendar month** | Simple, no billing needed |
| **Correct iOS API: NETunnelProviderProtocol** | No `NEVPNProtocolWireGuard` exists |
| **Android: Custom Kotlin platform channel** | Full control over VPN settings |

---

## 📦 FILE INVENTORY

Total files created: **20**

**API (`/api`):**
- `package.json`, `tsconfig.json`, `.env.example`, `Dockerfile`, `README.md`
- `src/server.ts`, `src/config.ts`
- `src/middleware/logger.ts`, `errorHandler.ts`, `authenticate.ts`
- `src/db/pool.ts`, `migrations/001_initial_schema.sql`, `migrate.ts`
- `src/redis/client.ts`
- `src/services/AuthService.ts`, `MeteringService.ts`, `ProvisionService.ts`
- `src/routes/auth.ts`, `devices.ts`, `peers.ts`, `catalogue.ts`
- `src/routes/index.ts`, `routes.ts`
- `src/agenthub/AgentHub.ts`
- `src/seed.ts`

**Node Agent (`/node-agent`):**
- `go.mod`, `main.go`, `config/config.go`, `agent/agent.go`
- `Dockerfile`, `README.md`

**Documentation (`/docs`):**
- `requirements.md`, `design.md`, `tasks.md`, `PROJECT_STATUS.md`

**Project root:**
- `README.md`

---

**Next step:** Build the Flutter Android client per `docs/tasks.md`.
