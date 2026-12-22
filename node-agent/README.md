# RWAXVPN Node Agent

Go daemon running on each VPN node. Handles WireGuard peer lifecycle and usage reporting.

## Features

- Outbound WebSocket connection to control plane (no inbound port required)
- WireGuard peer management via wgctrl
- Usage reporting every 60 seconds
- Idle peer expiry (10 minutes default)
- Graceful shutdown with usage drain
- Prometheus metrics endpoint (localhost only)

## Build

```bash
# Install dependencies
go mod download

# Build binary
go build -o rwaxvpn-agent
```

## Run

```bash
# Set environment variables
export NODE_ID=jhb-01
export NODE_TOKEN=<agent_token_from_bootstrap>
export WIREGUARD_IFACE=wg0
export WIREGUARD_PORT=51820
export API_WS_URL=wss://api.rwaxvpn.co.za/v1/agent/ws
export IDLE_EXPIRY_MINUTES=10
export REPORT_INTERVAL_SEC=60

# Start agent
./rwaxvpn-agent
```

## Metrics

Exposes Prometheus-compatible metrics on `localhost:9090/metrics`:

- `agent_active_peers` - Current active peer count
- `agent_bytes_total` - Total bytes transferred
- `agent_errors_total` - Error count

## nftables

The agent automatically applies nftables rules for:
- IP forwarding
- Tunnel traffic routing
- IPv6 blocking on public interface
- SMTP port 25 blocking
- Per-peer rate limiting

---

**Note:** This agent requires root privileges to configure WireGuard and nftables.
