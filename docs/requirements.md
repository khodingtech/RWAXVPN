# RWAXVPN — Requirements
**Product:** RWAXVPN  
**For:** Personal use (you + friends)  
**Format:** EARS (Easy Approach to Requirements Syntax)  
**Status:** APPROVED v5  
**Last updated:** 2025-07-16

---

## Table of Contents
1. [Glossary](#1-glossary)
2. [Installation](#2-installation)
3. [Functional Requirements](#3-functional-requirements)
   - 3.1 Authentication and Identity
   - 3.2 Device Registration
   - 3.3 Peer Provisioning
   - 3.4 Data Metering and Quota Enforcement
   - 3.5 Server Catalogue
   - 3.6 VPN Node Agent
   - 3.7 Client Application
4. [Privacy and Security Requirements](#4-privacy-and-security-requirements)
5. [Constraints and Assumptions](#5-constraints-and-assumptions)

---

## 1. Glossary

| Term | Definition |
|---|---|
| **Peer** | A WireGuard peer entry on a node, representing one device's active tunnel. |
| **Device** | A physical or virtual machine running the RWAXVPN client app. |
| **Node** | A Linux server running WireGuard and the RWAXVPN node agent. |
| **Control Plane** | The backend API (`/api`) responsible for auth, provisioning, and metering. |
| **Node Agent** | The Go daemon (`/node-agent`) running on each node, managing WireGuard and reporting usage. The agent connects outbound to the control plane; no inbound port is exposed. |
| **Agent WebSocket** | The persistent outbound WebSocket connection the node agent maintains to the control plane. |
| **Free Tier** | A plan that allows up to 2 GB of outbound + inbound transfer per calendar month. |
| **Tunnel IP** | The private IP address assigned to a device inside the WireGuard overlay network. |
| **Cap** | The 2 GB monthly data limit applied to free-tier peers. |
| **Revoke** | Removing a peer entry from a node's WireGuard interface, cutting the tunnel. |
| **Restore** | Re-adding a previously revoked peer when the monthly quota resets. |
| **Delta** | The difference in bytes transferred between two successive WireGuard counter samples. |
| **Idle peer** | A peer whose last WireGuard handshake timestamp is older than 10 minutes. |
| **ZAR** | South African Rand — used only for illustration; you decide your billing (or none). |
| **Kill switch (Android)** | Always-on VPN + "Block connections without VPN" setting at the OS level. |
| **Aggregate bytes** | Per-peer total bytes transferred for the current calendar month, stored without timestamps or IP associations. |

---

## 2. Installation

**One-Click Installer Available** ✅

A complete all-in-one setup script is included in `installer/`:

| Platform | Command |
|---|---|
| **Windows** | `cd installer && setup.bat` |
| **macOS/Linux** | `cd installer && chmod +x setup.sh && ./setup.sh` |

The installer:
- Checks Docker is installed
- Builds and starts all services (API, PostgreSQL, Redis, Node Agent)
- Runs database migrations automatically
- Seeds the default Johannesburg node
- Provides setup instructions for the mobile client

**What gets installed:**
| Component | Port | Purpose |
|---|---|---|
| Control Plane API | 3000 | REST API endpoints |
| Agent WebSocket | 3001 | Node agent WebSocket connections |
| Node Agent (UDP) | 51820 | WireGuard VPN traffic |
| PostgreSQL | 5432 | Database (internal) |
| Redis | 6379 | Cache/Rate limiting (internal) |

**Access URLs:**
- **API:** http://localhost:3000
- **Health Check:** http://localhost:3000/healthz
- **WebSocket:** ws://localhost:3001

**Managing the service:**
```bash
# View logs
docker-compose logs -f

# Stop the service
cd /path/to/RWAXVPN
docker-compose down
```

**Building the mobile client:**
```bash
# Build Android APK
cd app
flutter build apk

# Install on Android device
adb install app/build/app/outputs/apk/release/app-release.apk
```

---

## 3. Functional Requirements

### 2.1 Authentication and Identity

**REQ-AUTH-001** *(P1)*  
The system shall support user registration with an email address and a hashed password (bcrypt, min cost 12).

**REQ-AUTH-002** *(P1)*  
When a user logs in successfully, the system shall issue a short-lived JWT access token (15-minute expiry) and a long-lived refresh token (30-day expiry) stored in the database as a bcrypt hash.

**REQ-AUTH-003** *(P1)*  
When a refresh token is presented and is valid, the system shall rotate it: issue a new pair and invalidate the old refresh token within the same transaction.

**REQ-AUTH-004** *(P1)*  
When a user logs out, the system shall immediately invalidate all refresh tokens associated with that session.

**REQ-AUTH-005** *(P1)*  
The system shall enforce rate limiting on the login and registration endpoints: no more than 10 attempts per IP address per 10-minute window.

**REQ-AUTH-006** *(P1)*  
The system shall require email verification before allowing a new account to initiate device registration.

**REQ-AUTH-007** *(P1)*  
The system shall provide a password-reset flow via a time-limited (1-hour) signed token.

---

### 2.2 Device Registration

**REQ-DEV-001** *(P1)*  
The client app shall generate a WireGuard keypair entirely on the device; the private key shall never be transmitted or stored outside the device's secure storage.

**REQ-DEV-002** *(P1)*  
When a user registers a device, the client shall send only the WireGuard public key, a device name, and platform type (Android / iOS / Windows) to the control plane.

**REQ-DEV-003** *(P1)*  
The system shall associate the device record with the authenticated user's account and persist the public key, device name, platform, and creation timestamp.

**REQ-DEV-004** *(P1)*  
In Phase 1, the system shall allow each user account to register exactly 1 device.

**REQ-DEV-005** *(P1)*  
When a user deletes a device, the system shall instruct all relevant node agents to revoke all active peers for that device, then delete the device record.

**REQ-DEV-006** *(P1)*  
The system shall allow a user to view a list of all registered devices (name, platform, creation date) without exposing the public key.

---

### 2.3 Peer Provisioning

**REQ-PROV-001** *(P1)*  
When a client requests a connection to a chosen node, the control plane shall assign a unique tunnel IP and return: the node's WireGuard public key, endpoint, the assigned tunnel IP, and DNS server address.

**REQ-PROV-002** *(P1)*  
The control plane shall instruct the target node agent to add the peer (public key, tunnel IP, allowed IPs) over the WebSocket connection.

**REQ-PROV-003** *(P1)*  
The system shall complete provisioning and return configuration to the client within 5 seconds.

**REQ-PROV-004** *(P1)*  
If the target node agent's WebSocket is disconnected or the agent returns an error, the control plane shall return an appropriate error to the client.

**REQ-PROV-005** *(P1)*  
When a client calls the explicit disconnect endpoint (`POST /v1/peers/{id}/disconnect`), the control plane shall instruct the node agent to remove the peer immediately.

**REQ-PROV-006** *(P1)*  
The node agent shall independently expire idle peers: if a peer's last WireGuard handshake is older than 10 minutes, the agent shall remove the peer from the WireGuard interface and notify the control plane via the WebSocket.

**REQ-PROV-007** *(P1)*  
The system shall prevent a device from holding active peers on more than 1 node simultaneously.

**REQ-PROV-008** *(P1)*  
The control plane shall maintain a record of which tunnel IP is assigned to which device public key on which node, for metering purposes only.

---

### 2.4 Data Metering and Quota Enforcement

**REQ-METER-001** *(P1)*  
The node agent shall read WireGuard's peer byte counters every 60 seconds and compute a delta from the previous sample, held in memory. The raw counter values shall not be persisted.

**REQ-METER-002** *(P1)*  
When the node agent detects that a WireGuard counter has decreased (counter reset), the agent shall treat the new counter value as the absolute bytes transferred in that interval.

**REQ-METER-003** *(P1)*  
When the node agent restarts, it shall initialise per-peer in-memory baselines from the current WireGuard counters.

**REQ-METER-004** *(P1)*  
When a peer is removed, the agent shall report a final delta for that peer before removing it from the WireGuard interface.

**REQ-METER-005** *(P1)*  
The control plane shall store only aggregate byte counts per peer per calendar month; it shall not store per-interval deltas or timestamps.

**REQ-METER-006** *(P1)*  
While a user's plan is Free Tier, the system shall enforce a 2 GB (2,147,483,648 byte) monthly cap.

**REQ-METER-007** *(P1)*  
When a free-tier user's cumulative bytes reach or exceed 2 GB, the system shall immediately revoke all active peers for that user and block new provisioning requests until the monthly reset.

**REQ-METER-008** *(P1)*  
When the calendar month resets (UTC midnight on the 1st), the system shall restore provisioning eligibility.

**REQ-METER-009** *(P1)*  
The client app shall display the current month's data used and the 2 GB cap in real time, refreshing every 60 seconds while connected.

**REQ-METER-010** *(P1)*  
If the control plane has not received a usage report from a node agent for more than 5 minutes, the system shall flag that node as degraded.

---

### 2.5 Server Catalogue

**REQ-CAT-001** *(P1)*  
The system shall maintain a catalogue of VPN nodes with: unique ID, country, city, latitude, longitude, load percentage, health status.

**REQ-CAT-002** *(P1)*  
The control plane shall update load and health status for each node at least every 60 seconds.

**REQ-CAT-003** *(P2)*  
The client app shall display the server catalogue as an interactive world map showing node locations, allowing the user to select a server.

**REQ-CAT-004** *(P1)*  
The client app shall display a text list of servers (country, city, load indicator). In Phase 1, this list contains one entry.

**REQ-CAT-005** *(P1)*  
If a node's health status is offline, the system shall not offer it for provisioning.

---

### 2.6 VPN Node Agent

**REQ-AGENT-001** *(P1)*  
On startup, the node agent shall establish an outbound WebSocket connection to the control plane using a pre-shared bearer token. The agent shall not expose any inbound port to the network; the only port open to the internet is the WireGuard UDP port.

**REQ-AGENT-002** *(P1)*  
The node agent shall reconnect to the control plane WebSocket automatically on disconnection, using exponential back-off.

**REQ-AGENT-003** *(P1)*  
The control plane shall send peer management commands to the agent over the WebSocket: `add_peer`, `remove_peer`, `list_peers`.

**REQ-AGENT-004** *(P1)*  
When the agent receives an `add_peer` command, it shall add the peer to the WireGuard interface and update firewall rules.

**REQ-AGENT-005** *(P1)*  
When the agent receives a `remove_peer` command, it shall report a final usage delta, then remove the peer and firewall rules within 2 seconds.

**REQ-AGENT-006** *(P1)*  
The node agent shall monitor WireGuard handshake timestamps in memory. If a peer's last handshake is older than 10 minutes, the agent shall remove the peer and send a `peer_expired` notification.

**REQ-AGENT-007** *(P1)*  
The node agent shall send a usage report message over the WebSocket every 60 seconds containing per-peer byte deltas.

**REQ-AGENT-008** *(P1)*  
The node agent shall configure IP forwarding and firewall rules to route tunnel traffic to the internet.

**REQ-AGENT-009** *(P1)*  
The node agent shall run a DNS resolver for all tunnel clients. The DNS resolver shall not log individual queries.

**REQ-AGENT-010** *(P1)*  
The node agent shall configure the WireGuard interface with IPv4-only allowed IPs and simultaneously block IPv6 at the firewall level.

**REQ-AGENT-011** *(P3)*  
The node agent shall emit Prometheus-compatible metrics on localhost only.

**REQ-AGENT-012** *(P1)*  
On SIGTERM, the node agent shall send a final usage report over the WebSocket before exiting cleanly.

---

### 2.7 Client Application

**REQ-CLIENT-001** *(P1)*  
The client app shall be built with Flutter. Android is the target platform for Phase 1.

**REQ-CLIENT-002** *(P1)*  
The client app shall use WireGuard's official platform library for tunnel management.

**REQ-CLIENT-003** *(P2)*  
The client app shall display an interactive world map for server selection.

**REQ-CLIENT-004** *(P1)*  
When a user selects a server and confirms, the app shall establish the WireGuard tunnel within 5 seconds.

**REQ-CLIENT-005** *(P1)*  
While the tunnel is active, the app shall display a live data-used meter showing bytes consumed this month.

**REQ-CLIENT-006** *(P1)*  
On Android, the kill switch shall be implemented using "Always-on VPN" and "Block connections without VPN" settings. The app shall deep-link to the system VPN settings screen and detect whether these settings are active.

**REQ-CLIENT-007** *(P1)*  
The client app shall support auto-connect on untrusted Wi-Fi.

**REQ-CLIENT-008** *(P1)*  
The client app shall include an onboarding flow of no more than 5 screens, covering: what a VPN does, how the free tier works, kill switch instructions, and how to connect.

**REQ-CLIENT-009** *(P1)*  
The client app shall set the DNS server in the WireGuard tunnel configuration to the node's resolver, overriding any system-configured DNS.

**REQ-CLIENT-010** *(P1)*  
On Android, the client app shall include `::/0` in the WireGuard tunnel's AllowedIPs, routing all IPv6 traffic into the tunnel.

**REQ-CLIENT-011** *(P1)*  
When the VPN connection drops unexpectedly, the kill switch shall immediately block non-tunnel traffic, and the app shall attempt automatic reconnection up to 3 times.

**REQ-CLIENT-012** *(P1)*  
The client app shall not log the user's real IP address, browsing activity, DNS queries, or connection timestamps.

---

## 4. Privacy and Security Requirements

**REQ-SEC-001** *(P1)*  
The system shall store only: aggregate bytes per peer per calendar month, and no other per-connection data.

**REQ-SEC-002** *(P1)*  
Node agents shall not write WireGuard handshake events, DNS queries, or any peer-identifiable data to persistent storage.

**REQ-SEC-003** *(P1)*  
WireGuard private keys shall be generated on-device and stored only in the platform secure enclave.

**REQ-SEC-004** *(P1)*  
JWT signing keys and agent WebSocket tokens shall be rotatable without downtime.

**REQ-SEC-005 — DNS leak protection** *(P1)*  
The system shall route all DNS queries through the WireGuard tunnel to the node's resolver. DNS leak test must pass before release.

**REQ-SEC-006 — IPv6 leak protection** *(P1)*  
The system shall block all IPv6 traffic on the public interface. IPv6 leak test must pass before release.

**REQ-SEC-007 — Kill switch** *(P1)*  
When the tunnel interface is destroyed, all traffic shall be blocked at the OS level. Kill switch test must pass before release.

**REQ-SEC-008 — WebRTC protection** *(P1)*  
The system shall ensure WebRTC traffic does not bypass the tunnel. WebRTC leak test must pass before release.

---

## 5. Constraints and Assumptions

| # | Constraint / Assumption |
|---|---|
| C-01 | **One-click installer available.** Docker Compose handles all service setup automatically. |
| C-02 | **No billing system required.** Free tier only. You decide if and how to charge friends. |
| C-03 | **No admin dashboard required.** Admin via SQL/CLI for now. |
| C-04 | WireGuard is the only VPN protocol. OpenVPN is out of scope. |
| C-05 | Android is the only fully supported client platform in Phase 1. |
| C-06 | Node agent is written in Go, using `golang.zx2c4.com/wireguard` and `wgctrl`. |
| C-07 | Monorepo structure: `/api`, `/node-agent`, `/app`, `/docs`. |
| C-08 | No-logs is a hard architectural constraint. |
| C-09 | Phone numbers required for user registration (for verification). |
| C-10 | Free-tier cap reset: strict calendar month (UTC midnight 1st). |
| C-11 | Node agents connect outbound to the control plane. No inbound port other than WireGuard UDP. |
| C-12 | In Phase 1, each account may register exactly 1 device. |

---

*End of requirements.md — APPROVED v5. Personal use with one-click installer.*

