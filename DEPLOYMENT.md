# RWAXVPN Deployment Guide

This guide explains how to deploy RWAXVPN to production so friends can connect from anywhere.

## Architecture Overview

```
Friend's Device
    ↓ (HTTPS)
API Endpoint (Reverse Proxy + Let's Encrypt)
    ↓
Docker Container (Node.js API)
    ↓
PostgreSQL + Redis
```

## Option 1: Deploy to Railway (Free Tier)

Railway is the easiest option for personal projects.

### Setup

1. **Create Railway account** at https://railway.app

2. **Connect GitHub**
   - Push RWAXVPN to GitHub
   - Log in to Railway with GitHub

3. **Create a new project**
   - Click "New Project"
   - Select "GitHub Repo"
   - Choose RWAXVPN repository

4. **Add PostgreSQL plugin**
   - Click "Add"
   - Search "PostgreSQL"
   - Click "PostgreSQL"

5. **Add Redis plugin**
   - Click "Add"
   - Search "Redis"
   - Click "Redis"

6. **Configure API service**
   - Click "New" → "GitHub Repo"
   - Select `/api` as the root directory
   - Add environment variables:

```
NODE_ENV=production
JWT_SECRET=<generate: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))">
SYBIL_IP_HMAC_SECRET=<generate same as above>
```

7. **Railway auto-generates:**
   - `DATABASE_URL` (from PostgreSQL plugin)
   - `REDIS_URL` (from Redis plugin)

8. **Deploy** → Click "Deploy"
   - Railway automatically runs `npm start` (defined in package.json)
   - Database migrations run on startup

### Access Your API

```bash
curl https://<railway-domain>.railway.app/healthz
```

---

## Option 2: Deploy to Render (Free Tier)

### Setup

1. **Create Render account** at https://render.com

2. **Create PostgreSQL database**
   - Click "New" → "PostgreSQL"
   - Region: Choose closest to you
   - Create

3. **Create Redis cache**
   - Click "New" → "Redis"
   - Region: Same as PostgreSQL
   - Create

4. **Deploy API service**
   - Click "New" → "Web Service"
   - Connect GitHub repository
   - Settings:
     - **Name:** `rwaxvpn-api`
     - **Region:** Same as database
     - **Build command:** `cd api && npm ci && npm run build`
     - **Start command:** `npm start`
   - Add environment variables:

```
NODE_ENV=production
DATABASE_URL=<copy from PostgreSQL dashboard>
REDIS_URL=<copy from Redis dashboard>
JWT_SECRET=<generate: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))">
SYBIL_IP_HMAC_SECRET=<generate same>
PORT=3000
```

5. **Deploy** → Click "Deploy Web Service"

### Access Your API

```bash
curl https://<service-name>.onrender.com/healthz
```

---

## Option 3: Self-Hosted (DigitalOcean/AWS/Linode)

### Prerequisites

- Linux server (Ubuntu 22.04 recommended)
- SSH access
- Domain name (optional but recommended)

### Step 1: Update System

```bash
ssh root@your_server
apt update && apt upgrade -y
apt install -y docker.io docker-compose nginx certbot python3-certbot-nginx
```

### Step 2: Clone Repository

```bash
git clone https://github.com/your-user/RWAXVPN.git
cd RWAXVPN
```

### Step 3: Set Environment Variables

```bash
cp api/.env.example api/.env
nano api/.env
```

Edit these:
```
NODE_ENV=production
DATABASE_URL=postgresql://rwaxvpn:rwaxvpn@postgres:5432/rwaxvpn
REDIS_URL=redis://redis:6379
JWT_SECRET=<generate: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))">
SYBIL_IP_HMAC_SECRET=<generate same>
CORS_ORIGIN=https://your-domain.com
```

### Step 4: Start Services

```bash
docker-compose -f docker-compose.prod.yml up -d
```

(Create `docker-compose.prod.yml` with production settings)

### Step 5: Setup HTTPS with Nginx

```bash
nano /etc/nginx/sites-available/rwaxvpn
```

```nginx
upstream api {
    server localhost:3000;
}

server {
    server_name your-domain.com;
    location / {
        proxy_pass http://api;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable the site:
```bash
ln -s /etc/nginx/sites-available/rwaxvpn /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

### Step 6: Enable HTTPS

```bash
certbot --nginx -d your-domain.com
```

---

## Production Checklist

- [ ] Generated random JWT_SECRET (32+ characters)
- [ ] Generated random SYBIL_IP_HMAC_SECRET (32+ characters)
- [ ] Database backups configured
- [ ] SSL/TLS certificate installed
- [ ] Monitored for errors/crashes
- [ ] Rate limiting enabled
- [ ] CORS restricted to trusted origins
- [ ] Secrets not committed to git
- [ ] Database user passwords changed from defaults
- [ ] Logs stored persistently

---

## Monitoring

### Logs

```bash
# Docker
docker-compose logs -f api

# Self-hosted (systemd)
journalctl -u docker -f
```

### Health Check

```bash
curl https://your-domain.com/healthz
```

Should return:
```json
{"status":"ok","timestamp":"2026-12-21T10:30:00.000Z"}
```

---

## Scaling (Phase 2+)

For more nodes/users:

1. **Load balancer** (nginx, AWS ELB)
2. **Multiple API instances** (Kubernetes, Docker Swarm)
3. **Connection pooling** (PgBouncer for PostgreSQL)
4. **CDN** for static assets (Cloudflare, Bunny CDN)

---

## Support

Issues? Check:
- `docker-compose logs api`
- PostgreSQL logs
- Nginx access/error logs

