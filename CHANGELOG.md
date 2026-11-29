# Changelog

All notable changes to Asterism are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). While the major
version is 0, a minor release may change configuration or APIs; such changes
are listed under **Changed**.

## [Unreleased]

## [0.1.0] - 2026-11-29

The first release: a self-hosted observatory for a VPS, shipped as one Go
binary with an embedded web UI, a lightweight agent, a CLI and an MCP server.
Read-only by default.

### Added

- **Hub and agent.** `asterism serve` with three collection modes:
  - `agent`: `asterism-agent` dials out from each VPS and streams containers, services, ports, proxies and metrics.
  - `ssh`: read-only commands run over the system `ssh` client.
  - `showcase`: a fictional VPS for demos.
- **Projects.** Compose projects, systemd units and processes grouped into projects with categories, roles, health scores, memory and CPU cost, and real icons (uploads, favicons, detected technologies).
- **Topology.** A 2.5D isometric architecture map and a 2D constellation view, for the whole host and per project. Edges and labels never pass under a node.
- **Project pages.** Tabs for the architecture map (sized to the window), services, and domains and routing.
- **Projects list.** Grid and list views.
- **Containers.** Every container with health, restarts, OOM kills, live CPU and memory, and public URLs from the ingress routes. Images, volumes, networks and disk usage tabs; per-container live charts, configuration, events and logs.
- **Network.** Listening ports classified as public, loopback or internal. Ingress routes and upstreams from Nginx, Caddy, HAProxy, Traefik labels and Cloudflare Tunnel.
- **Host vitals.** CPU, memory, disk, uptime and network at 1 s resolution, streamed to canvas charts.
- **Alerts.** Built-in alert rules, silences, and notification channels for Slack, signed webhooks, SMTP, Web Push, Discord and Telegram, stored in SQLite.
- **Events.** Lifecycle events, alerts and an audit log of container actions.
- **Container actions.** Start, stop, restart and pause, off by default and guarded by `allow_actions`, scoped tokens and the audit log.
- **CLI.** `status`, `top`, `ps`, `ports`, `ingress`, `logs`, `topo` and `events`, against a running hub.
- **MCP server.** 19 read-only tools over stdio (`asterism mcp`) and stateless Streamable HTTP (`/mcp`).
- **Admin sessions.** 30-day browser sessions that survive restarts.
- **Docs.** The system blueprint, deployment files for systemd, Nginx and Docker Compose, and screenshots of every page in both themes.
- **Versioning.** The hub and agent take their version from the git tag at build time.

[Unreleased]: https://github.com/prabhavalabs/asterism/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/prabhavalabs/asterism/releases/tag/v0.1.0
