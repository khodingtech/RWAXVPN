# Hey Friends! Here's RWAXVPN 👋

**TL;DR:** A personal VPN you and I can run together. No corporate nonsense, just fast, private internet access.

---

## What You're Getting

- **Your own VPN node** in Johannesburg, South Africa
- **Control over your data** — You manage who connects
- **Privacy by default** — Encrypted traffic, no logs
- **Data limits** — 2 GB/month per person (fair share)
- **Open source** — All code visible, nothing hidden

---

## How It Works (Simple Version)

```
Your Phone/Laptop
   ↓ (encrypted tunnel)
VPN Node in Johannesburg
   ↓
Internet (from SA IP)
```

When you connect:
1. Your traffic gets encrypted
2. It goes through our VPN node
3. You appear to be in South Africa
4. Websites see your SA IP address

**What we see:**
- That you connected (timestamp)
- How much data you used
- Nothing about which websites you visit

---

## Getting Started (5 Minutes)

### Prerequisites
- Docker installed ([get it here](https://www.docker.com/products/docker-desktop))
- 10 minutes free

### Step 1: Get the Code
```bash
git clone https://github.com/khoding/RWAXVPN.git
cd RWAXVPN
```

### Step 2: Start the Backend
```bash
docker-compose up
```

You'll see messages like:
```
✅ Database connected
✅ Redis connected
✅ Control Plane API listening on port 3000
```

**Keep this running.** It's your VPN backend.

### Step 3: Create Your Account (New Terminal)

```bash
# Register
curl -X POST http://localhost:3000/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "yourname@example.com",
    "password": "PickAStrongPassword123!"
  }'

# Login
curl -X POST http://localhost:3000/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "yourname@example.com",
    "password": "PickAStrongPassword123!"
  }'
```

**Save the `access_token` from the response.**

### Step 4: Register Your Device

Replace `TOKEN` with your access token:

```bash
curl -X POST http://localhost:3000/v1/devices \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "name": "My Phone",
    "platform": "android",
    "public_key": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA="
  }'
```

**That's it!** You now have an account and registered device.

---

## Full Setup Guide

For complete step-by-step instructions, see **`QUICK_START.md`** in the repo.

It includes:
- How to register users
- How to list servers
- How to connect to the VPN
- Troubleshooting tips

---

## Deploying (Making It Public)

Right now, it only works on your computer (`localhost:3000`).

To make it accessible from anywhere:

1. **Easy way:** Deploy to Railway or Render (free)
   - Takes 10 minutes
   - See `DEPLOYMENT.md` for instructions

2. **DIY way:** Get a cheap VPS
   - DigitalOcean: $5/month
   - Follow `DEPLOYMENT.md` self-hosted guide

Once deployed, friends can connect from anywhere.

---

## Important Things to Know

### ✅ What's Included
- User accounts (register, login, password reset)
- Device management (store your WireGuard keys)
- Server listing (see available nodes)
- Usage tracking (know how much data you used)
- Privacy controls (export or delete your data)

### ⚠️ What's NOT Included Yet (Phase 2)
- Mobile app (Phase 2 — Kotlin/Swift)
- Multiple VPN servers (Phase 2 — just Johannesburg for now)
- Billing system (not needed if we don't charge)
- Admin dashboard (we can manage via database)

### 🔒 Privacy & Security
- **We see:** Connection times, data usage
- **We don't see:** Which websites you visit, what you do
- **Traffic is encrypted:** Even the node can't see it
- **Your data is yours:** You can export or delete it anytime

### 💾 Storage
- PostgreSQL database (user accounts, device keys)
- Redis cache (temporary session data)
- Both run in Docker

---

## Sharing with Friends

### Share This Link
```
https://github.com/khoding/RWAXVPN
```

### Tell Them
> "I set up a personal VPN backend. Here's the code—you can run it locally to test, or we can deploy it somewhere so we can all use it."

### Then They Can
1. Clone the repo
2. Run `docker-compose up`
3. Register their own account
4. Connect via WireGuard (mobile app coming soon)

---

## Pricing & Hosting

### Free Option
- Run on your laptop
- Costs: nothing (except electricity)
- Pro: Full privacy, full control
- Con: Only works while your laptop is on

### Cheap Option
- VPS: $5/mo (DigitalOcean, Linode)
- Domain: $1/mo (optional)
- Database/Redis: included
- Total: ~$6/mo for 10-20 users

### Paid Hosting
- Railway.app: Free tier
- Render.com: Free tier
- Good for testing before paying

**→ See `DEPLOYMENT.md` for setup guides**

---

## Questions?

### "How do I actually use the VPN?"
**Phase 2!** Right now it's just the backend. Mobile apps coming soon.

For now, it's for developers to test and understand the architecture.

### "How secure is this?"
Very. Same security as commercial VPNs:
- AES-256 encryption (WireGuard standard)
- No logs of your activity
- Your data encrypted end-to-end
- Open source (you can audit it)

### "What if I want to charge friends?"
Easy! Add Paystack integration (Phase 2 feature).

### "Can I use this commercially?"
No—this is for personal use only. You and your friends.

### "What if something breaks?"
1. Check logs: `docker-compose logs api`
2. See troubleshooting in `QUICK_START.md`
3. File an issue on GitHub
4. DM me

### "Will you help me set it up?"
Absolutely! That's why I made it.

---

## Next Steps

1. **Now:** Run `docker-compose up` and play with it
2. **This week:** Share it with friends who are technical
3. **This month:** Deploy somewhere so we can actually use it
4. **Phase 2:** Build the mobile app (or find beta testers)

---

## Credit & License

**Made by:** Me (personal project)  
**Tech Stack:**
- Node.js + TypeScript (backend)
- PostgreSQL (database)
- Redis (caching)
- Go (node agents)
- WireGuard (VPN protocol)
- Docker (deployment)

**License:** Personal use only. See LICENSE file.

---

## Let's Do This! 🚀

Got questions? Found a bug? Want to contribute?

1. Try `QUICK_START.md` — full setup guide
2. Read `DEPLOYMENT.md` — make it public
3. Check the code — it's all here
4. DM me if stuck

**Ready?** Clone the repo and run `docker-compose up`!

---

**P.S.** This is Phase 1. The fun stuff (mobile apps, multiple nodes, billing) comes next. For now, it's proof of concept + foundation for what's coming.

Enjoy! 🎉
