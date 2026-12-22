# RWAXVPN — System Design
**Product:** RWAXVPN  
**For:** Personal use (you + friends)  
**Status:** DRAFT v2 — awaiting approval  
**Last updated:** 2025-07-16  
**Covers:** Phase 1 fully. Phases 2 and 3 at interface-boundary level only.

---

## Table of Contents
1. [Component Architecture](#1-component-architecture)
2. [Technology Choices and Library Decisions](#2-technology-choices-and-library-decisions)
3. [PostgreSQL Schema](#3-postgresql-schema)
4. [WebSocket Message Protocol (Agent ↔ Control Plane)](#4-websocket-message-protocol-agent--control-plane)
5. [REST API Surface](#5-rest-api-surface)
6. [Metering Algorithm](#6-metering-algorithm)
7. [Sequence Diagrams](#7-sequence-diagrams)
8. [nftables Rule Set](#8-nftables-rule-set)
9. [Threat Model — Design Mapping](#9-threat-model--design-mapping)
10. [Phase 2 and Phase 3 Extension Points](#10-phase-2-and-phase-3-extension-points)
11. [Proposed Additions (Flagged for Approval)](#11-proposed-additions-flagged-for-approval)

---

## 1. Component Architecture

### 1.1 Component Diagram

```
┌──────────────────────────────────────────────────────────────────────────────┐
│  Monorepo root                                                               │
│                                                                              │
│  /api          /node-agent      /app            /docs                       │
│  Node.js/TS    Go               Flutter                       Ansible       │
│  Express       wgctrl-go        (Android P1)                 (node config)   │
└──────────────────────────────────────────────────────────────────────────────┘

PHASE 1 RUNTIME TOPOLOGY
═══════════════════════

┌──────────────────────────────────────┐
│          Android Device              │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  Flutter App                   │  │
│  │  - UI layer (Dart)             │  │
│  │  - VpnService (Kotlin bridge)  │  │
│  │  - WireGuard GoBackend via     │  │
│  │    platform channel            │  │
│  │  - Android Keystore (priv key) │  │
</content>