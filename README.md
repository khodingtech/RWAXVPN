# RWAXVPN — Personal VPN for You and Your Friends

A simple WireGuard VPN with map-based server selection and data metering.  
**No billing. No admin dashboard. Just connect and use.**

## What's Built

| Component | Status | Notes |
|---|---|---|
| Control Plane API | ✅ Skeleton | Node.js/TypeScript, PostgreSQL, Redis |
| Node Agent | ✅ Skeleton | Go with wgctrl-go |
| Documentation | ✅ Complete | requirements.md, design.md, tasks.md |

## Quick Start

```bash
# 1. Start PostgreSQL and Redis
docker run -d --name rwaxvpn-db -e POSTGRES_PASSWORD=secret -p 5432:5432 postgres:16
docker run -d --name rwaxvpn-redis -p 6379:6379 redis:7

# 2. Setup API
cd api
npm install
cp .env.example .env
# Edit .env with your PostgreSQL/Redis URLs
npx ts-node src/db/migrate.ts
npx ts-node src/seed.ts
npm run dev

# 3. Setup Node Agent
cd node-agent
export NODE_ID=jhb-01
export NODE_TOKEN=<token_from_seed_output>
export API_WS_URL=ws://localhost:3001
go run main.go
```

## What's Next

1. Build the Flutter Android client (Kotlin platform channel + wireguard-android)
2. Implement nftables rules in Go
3. Test leak protection (DNS, IPv6, kill switch)
4. Run the full vertical slice (register → register device → connect → meter)

## Project Structure

```
RWAXVPN/
├── api/              # Control Plane API (Node.js/TypeScript)
├── node-agent/       # VPN Node Agent (Go)
├── app/              # Flutter client (Phase 1: Android)
├── infra/            # Infrastructure (Terraform/Ansible - optional)
└── docs/             # Specifications and tasks
```

## What's NOT Included

- **No billing system** - You decide if and how to charge friends
- **No admin dashboard** - Admin via SQL/CLI for now
- **No staff management** - Just your users
- **No corporate compliance** - Simplified for personal use

## Requirements

See `docs/requirements.md` for full details.  
Key requirements: no-logs, DNS leak protection, IPv6 leak protection, kill switch.

## License

Personal use only. Don't redistribute.
