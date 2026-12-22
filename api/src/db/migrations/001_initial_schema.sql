-- ============================================================
-- Migration 001: Initial Schema (Personal Use)
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- users
-- For personal use - simple auth, no billing
-- ============================================================
CREATE TABLE users (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT,
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    plan          TEXT NOT NULL DEFAULT 'free'
                  CHECK (plan IN ('free', 'unlimited')),
    status        TEXT NOT NULL DEFAULT 'active'
                  CHECK (status IN ('active', 'suspended')),
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE users IS 'Personal user accounts. No billing records.';

-- ============================================================
-- email_verifications
-- ============================================================
CREATE TABLE email_verifications (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at    TIMESTAMPTZ
);

-- ============================================================
-- refresh_tokens
-- ============================================================
CREATE TABLE refresh_tokens (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash  TEXT NOT NULL,
    issued_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at  TIMESTAMPTZ NOT NULL,
    revoked_at  TIMESTAMPTZ,
    device_id   UUID
);

-- ============================================================
-- password_resets
-- ============================================================
CREATE TABLE password_resets (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at    TIMESTAMPTZ
);

-- ============================================================
-- devices
-- ============================================================
CREATE TABLE devices (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    public_key   TEXT NOT NULL UNIQUE,
    name         TEXT NOT NULL,
    platform     TEXT NOT NULL CHECK (platform IN ('android', 'ios', 'windows')),
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- nodes
-- ============================================================
CREATE TABLE nodes (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            TEXT NOT NULL UNIQUE,
    country         TEXT NOT NULL,
    city            TEXT NOT NULL,
    latitude        DOUBLE PRECISION NOT NULL,
    longitude       DOUBLE PRECISION NOT NULL,
    wg_public_key   TEXT NOT NULL,
    wg_endpoint     TEXT NOT NULL,
    wg_interface    TEXT NOT NULL DEFAULT 'wg0',
    tunnel_cidr     CIDR NOT NULL,
    dns_ip          INET NOT NULL,
    health          TEXT NOT NULL DEFAULT 'healthy'
                    CHECK (health IN ('healthy', 'degraded', 'offline')),
    load_pct        SMALLINT NOT NULL DEFAULT 0 CHECK (load_pct BETWEEN 0 AND 100),
    last_heartbeat  TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- node_tokens
-- ============================================================
CREATE TABLE node_tokens (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    node_id     UUID NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
    token_hash  TEXT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    revoked_at  TIMESTAMPTZ
);

-- ============================================================
-- peers
-- ============================================================
CREATE TABLE peers (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id       UUID NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
    node_id         UUID NOT NULL REFERENCES nodes(id),
    tunnel_ip       INET NOT NULL,
    UNIQUE (node_id, tunnel_ip)
);

-- ============================================================
-- usage_monthly
-- Aggregate bytes per device per node per month (for 2GB cap)
-- ============================================================
CREATE TABLE usage_monthly (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id     UUID NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
    node_id       UUID NOT NULL REFERENCES nodes(id),
    year_month    CHAR(7) NOT NULL,
    bytes_total   BIGINT NOT NULL DEFAULT 0 CHECK (bytes_total >= 0),
    UNIQUE (device_id, node_id, year_month)
);

-- ============================================================
-- sybil_ip_hmacs
-- For Sybil protection (keyed HMAC, 30-day retention)
-- ============================================================
CREATE TABLE sybil_ip_hmacs (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hmac        TEXT NOT NULL,
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at  TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_sybil_hmac ON sybil_ip_hmacs (hmac);

-- ============================================================
-- Indexes
-- ============================================================
CREATE INDEX idx_users_email ON users (email);
CREATE INDEX idx_users_plan_status ON users (plan, status);
CREATE INDEX idx_devices_user_id ON devices (user_id);
CREATE INDEX idx_peers_device_id ON peers (device_id);
CREATE INDEX idx_peers_node_id ON peers (node_id);
CREATE INDEX idx_usage_monthly_device_id ON usage_monthly (device_id);
CREATE INDEX idx_usage_monthly_year_month ON usage_monthly (year_month);
