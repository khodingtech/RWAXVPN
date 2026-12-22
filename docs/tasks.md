# RWAXVPN — Tasks (Phase 1)

**Product:** RWAXVPN  
**For:** Personal use (you + friends)  
**Status:** DRAFT v2 — awaiting approval  
**Last updated:** 2025-07-16

---

## Prerequisites Checklist

Before starting, ensure:

- [ ] PostgreSQL 16 instance available
- [ ] Redis 7 instance available
- [ ] Go 1.22+ installed
- [ ] Flutter 3.22+ installed

---

## Phase 1 — Working Tunnel (MVP)

**Goal:** One user, one Android device, one Johannesburg node connects and meters.  
**Acceptance:** Full vertical slice — account creation → device registration → peer provisioning → metering → cap enforcement.

---

### Task Group 1: Backend Setup

| ID | Task | Est. | Acceptance |
|---|---|---|---|
| T1.1.1 | Install Node.js dependencies | 5 min | `npm install` succeeds |
| T1.1.2 | Create `.env` from `.env.example` | 2 min | `.env` exists with valid values |
| T1.1.3 | Create PostgreSQL database | 5 min | `psql -c "SELECT 1"` succeeds |
| T1.1.4 | Create Redis instance | 5 min | `redis-cli ping` returns `PONG` |
| T1.1.5 | Run migrations | 5 min | No errors in `src/db/migrate.ts` output |
| T1.1.6 | Seed Johannesburg node | 5 min | Seed output shows token |
| T1.1.7 | Start API server | 2 min | Server logs listening on port 3000 |

---

### Task Group 2: API Core

| ID | Task | Est. | Acceptance |
|---|---|---|---|
| T2.1.1 | Implement register endpoint | 15 min | POST `/v1/auth/register` creates user |
| T2.1.2 | Implement login endpoint | 10 min | POST `/v1/auth/login` returns tokens |
| T2.1.3 | Implement devices registration | 10 min | POST `/v1/devices` returns 201 |
| T2.1.4 | Implement devices listing | 5 min | GET `/v1/devices` returns array |
| T2.1.5 | Implement device deletion | 5 min | DELETE removes device and peers |
| T2.1.6 | Implement peer provisioning | 15 min | POST `/v1/peers` returns config |
| T2.1.7 | Implement disconnect endpoint | 10 min | POST `/v1/peers/:id/disconnect` works |
| T2.1.8 | Implement peer status | 5 min | GET `/v1/peers/status` returns active/bytes |
| T2.1.9 | Test cap exceeded (2 GB) | 5 min | After 2 GB, provisioning blocked |
| T2.1.10 | Run leak tests | 15 min | DNS/IPv6/kill switch tests pass |

**Files modified:**
- `src/services/AuthService.ts`, `ProvisionService.ts`, `MeteringService.ts`
- `src/routes/auth.ts`, `devices.ts`, `peers.ts`
- `src/agenthub/AgentHub.ts`
- `src/server.ts`

---

### Task Group 3: Node Agent

| ID | Task | Est. | Acceptance |
|---|---|---|---|
| T3.1.1 | Implement WebSocket connection | 15 min | Agent connects to control plane |
| T3.1.2 | Implement add_peer handler | 20 min | Uses wgctrl to add peer |
| T3.1.3 | Implement remove_peer handler | 15 min | Uses wgctrl to remove peer |
| T3.1.4 | Implement idle expiry loop | 10 min | Removes peers after 10 min no handshake |
| T3.1.5 | Implement metering loop | 10 min | Sends usage_report every 60s |
| T3.1.6 | Implement nftables rules | 15 min | IP forwarding, IPv6 block, DNS |

---

### Task Group 4: Flutter Client (Android)

| ID | Task | Est. | Acceptance |
|---|---|---|---|
| T4.1.1 | Create Flutter project | 5 min | `flutter create app` succeeds |
| T4.1.2 | Platform channel (Kotlin) | 20 min | Key generation, start/stop tunnel |
| T4.1.3 | Kill switch deep-link | 10 min | Links to system VPN settings |
| T4.1.4 | Onboarding screens | 10 min | 5-screen flow |
| T4.1.5 | Server list view | 5 min | Shows Johannesburg node |
| T4.1.6 | Connect/disconnect flow | 10 min | Calls API, passes config to platform |
| T4.1.7 | Data meter display | 5 min | Shows bytes used / 2 GB |
| T4.1.8 | Leak tests | 15 min | DNS/IPv6/kill switch pass |

---

## Phase 2 & Phase 3 — Optional

### Phase 2 — Second Node

| ID | Task | Est. |
|---|---|---|
| P2.1 | Add Cape Town node | 20 min |
| P2.2 | Optional admin dashboard | 2 hours |

### Phase 3 — Scale and Platforms

| ID | Task | Est. |
|---|---|---|
| P3.1 | Frankfurt node | 20 min |
| P3.2 | iOS client | 2 hours |
| P3.3 | Windows client | 2 hours |

---

*End of tasks.md — DRAFT v2. Personal use only.*
