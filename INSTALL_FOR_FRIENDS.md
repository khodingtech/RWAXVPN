# 🎯 RWAXVPN — Installation Guide for Friends

**Hi! Here's how to get the VPN working. Choose your path below.** 👇

---

## ⚡ The Quick Answer

**You need 2 things:**

1. **The VPN Backend** (runs on a server) → I'll deploy this, you get a link
2. **The VPN App** (runs on your phone) → Download from Play Store when available

**You DON'T need to download an .exe** — The backend is a web service, not a desktop app.

---

## 📱 Option 1: Use the VPN (When Mobile App is Ready)

**Coming Soon:** Flutter Android/iOS app

For now, here's what will happen:

1. Friend sends you download link
2. You install app on Android/iOS
3. You register/login
4. App connects to our VPN
5. You get SA IP address

**Status:** Phase 2 (not yet built)

---

## 🖥️ Option 2: Test on Your Computer (For Tech Friends)

If you want to test the backend locally right now:

### Step 1: Install Docker

Download Docker Desktop:
- **Windows/Mac:** https://www.docker.com/products/docker-desktop
- **Linux:** Follow [Docker docs](https://docs.docker.com/engine/install/)

### Step 2: Clone & Run

```bash
# Clone the repository
git clone https://github.com/khoding/RWAXVPN.git
cd RWAXVPN

# Start everything
docker-compose up
```

**You'll see:**
```
✅ Database connected
✅ Redis connected
✅ Control Plane API listening on port 3000
```

### Step 3: Test with curl

Open a new terminal:

```bash
# Register yourself
curl -X POST http://localhost:3000/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "yourname@example.com",
    "password": "Password123!"
  }'

# Login
curl -X POST http://localhost:3000/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "yourname@example.com",
    "password": "Password123!"
  }'
```

**See `QUICK_START.md` for more testing examples.**

---

## 🌍 Option 3: Use Public Deployment (Easiest)

When deployed publicly, you can use it like this:

```bash
# Instead of localhost:3000
curl -X POST https://rwaxvpn.example.com/v1/auth/register
```

Or use a client app (web/desktop/mobile).

---

## ❓ FAQ

### "Can I download an .exe?"
**No.** RWAXVPN is a backend service (like Netflix servers), not a client app.

What you CAN download:
- 📱 **Android app** (Phase 2) — Yes, .apk file
- 📱 **iOS app** (Phase 2) — Yes, App Store
- 🖥️ **Desktop app** (Optional) — Yes, .exe (Phase 3)

### "How do I actually use the VPN?"
**Step 1 (now):** Backend is ready
**Step 2 (soon):** Download Android/iOS app
**Step 3:** Register & connect

### "What's this .exe in the app folder?"
That's for a **desktop client** (Phase 2+), not the VPN backend. The backend is just the server—it runs in Docker.

### "Why no Windows client yet?"
Building it now for Android first (more users). Windows/macOS apps coming in Phase 3.

### "Can I self-host the backend?"
**Yes!** See `DEPLOYMENT.md`:
- Deploy to Railway (easiest, free)
- Deploy to Render (easy, free tier)
- Deploy to your own VPS ($5-10/mo)

### "Is it free?"
**Yes, Phase 1 is free.** I'm not charging friends. If we add billing later, it's opt-in.

### "How much data can I use?"
2 GB per month (free tier). Enough for browsing, news, light streaming.

---

## 🚀 Timeline

| When | What | Status |
|------|------|--------|
| **Now** | Backend API | ✅ Ready |
| **Week 2** | Deploy to public server | 🚧 Tomorrow |
| **Week 3-4** | Android app release | 🚧 Building |
| **Month 2** | iOS app release | 🚧 Planned |
| **Month 3** | Desktop app (Windows) | 🔮 Future |

---

## 📞 Still Confused?

### For Tech Questions
- Read `QUICK_START.md` for backend setup
- Read `DEPLOYMENT.md` for deployment options
- Check GitHub issues for bugs

### For Regular Use Questions
- Check `FOR_FRIENDS.md` for simpler explanation
- Wait for mobile app (Phase 2)

### For Help
- DM me on Telegram/WhatsApp
- File issue on GitHub

---

## What To Expect

### Phase 1 (MVP) ✅
- ✅ User accounts
- ✅ Device registration
- ✅ Backend API
- ✅ Docker setup
- ✅ Deployment guide

### Phase 2 (Mobile Apps) 🚧
- 🚧 Android app (Kotlin + WireGuard)
- 🚧 iOS app (Swift + NetworkExtension)
- 🚧 Public VPN backend
- 🚧 Friend onboarding

### Phase 3+ (Advanced) 🔮
- 🔮 Multiple VPN nodes
- 🔮 Billing system
- 🔮 Windows desktop app
- 🔮 Advanced analytics

---

## Right Now: What You Can Do

1. ✅ **Clone the repo** — `git clone https://github.com/khoding/RWAXVPN.git`
2. ✅ **Run backend locally** — `docker-compose up`
3. ✅ **Test the API** — Use curl examples
4. ✅ **Read the docs** — Understand how it works

**Next week:** I'll deploy it publicly so you can connect for real.

---

## Share This

Send friends this link when asking them to test:
```
https://github.com/khoding/RWAXVPN
```

Tell them:
> "Here's a personal VPN backend I built. Backend is ready. Mobile app coming in Phase 2. Want to test it locally?"

---

**Questions?** DM me. Want to contribute? Fork it on GitHub!

Happy testing! 🚀
