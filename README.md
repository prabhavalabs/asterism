<p align="center">
  <img src="docs/brand/logo-light.svg#gh-light-mode-only" alt="Asterism" height="56">
  <img src="docs/brand/logo-dark.svg#gh-dark-mode-only" alt="Asterism" height="56">
</p>

<p align="center">
  <strong>A self-hosted observatory for the VPS you actually run.</strong><br>
  One Go binary with an embedded web UI that maps projects, containers, open ports,<br>
  reverse-proxy routes and live resource cost, read-only by default.
</p>

<p align="center">
  <a href="https://github.com/prabhavalabs/asterism/actions/workflows/ci.yml"><img src="https://github.com/prabhavalabs/asterism/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-blue" alt="License: Apache-2.0"></a>
  <img src="https://img.shields.io/badge/go-1.27-00ADD8" alt="Go 1.27">
</p>

<p align="center">
  <img src="docs/media/screenshots/mockup/light/07-project-architecture.jpg#gh-light-mode-only" alt="Asterism project architecture map: nginx routing two domains to a web app, an admin app and an API, a worker, and shared Postgres and Garage storage, each block with live RAM and CPU" width="100%">
  <img src="docs/media/screenshots/mockup/dark/07-project-architecture.jpg#gh-dark-mode-only" alt="Asterism project architecture map: nginx routing two domains to a web app, an admin app and an API, a worker, and shared Postgres and Garage storage, each block with live RAM and CPU" width="100%">
</p>

> Screenshots use mock data modelled on a real deployment: every project, domain, host and
> image name is fictional, and no real server data is shown. The full set, in both themes and
> in social sizes, is in [`docs/media/screenshots`](docs/media/screenshots/).

## Why Asterism

A small VPS tends to grow into a dozen compose projects, a shared Postgres, a reverse proxy,
a Cloudflare Tunnel and a few systemd units. `docker ps` shows a flat list of containers;
Asterism shows the **system**: which project each container belongs to, what it costs in
memory and CPU, which ports are really public, and how traffic reaches it.

- **Projects, not containers.** Compose projects, systemd units and processes are grouped into
  projects with categories (production, staging, internal, tools), roles (proxy, app, worker,
  database, cache), health scores and memory cost as a share of the VPS. Each project gets a
  real icon: an uploaded image, a favicon from its compose directory or public domain, or a
  detected technology glyph.
- **A map you can read.** A 2.5D isometric architecture map and a 2D constellation layout,
  for the whole host and per project, with ingress, service, database and cache links.
- **Ingress and port visibility.** Nginx, Caddy, HAProxy, Traefik labels and Cloudflare Tunnel
  routes with their upstreams, next to every listening port classified as public, loopback or
  internal.
- **Live, cheap telemetry.** Host vitals and per-container cgroup v2 counters at 1 s
  resolution, streamed over ConnectRPC into canvas charts (`uPlot`).
- **Docker, fully inventoried.** Every container (running or stopped) with health, restarts,
  OOM kills and live usage, plus images, volumes, networks and `docker system df`.
- **Ask your server questions.** A read-only MCP server lets Claude and other MCP clients
  answer "what is eating memory?" or "which images are safe to delete?" from the same data.
- **Safe by default.** Binds to `127.0.0.1`, never returns environment values or secrets, and
  keeps start / stop / restart behind an explicit opt-in, scoped tokens and an audit trail.

## A tour

<table>
  <tr>
    <td width="50%">
      <img src="docs/media/screenshots/mockup/light/01-dashboard.jpg#gh-light-mode-only" alt="Overview dashboard with host CPU, memory, public ports, project health, live host telemetry and the VPS architecture map">
      <img src="docs/media/screenshots/mockup/dark/01-dashboard.jpg#gh-dark-mode-only" alt="Overview dashboard with host CPU, memory, public ports, project health, live host telemetry and the VPS architecture map">
      <p><strong>Overview.</strong> Host CPU and memory, public ports, project health and live
      host telemetry at 1 s resolution.</p>
    </td>
    <td width="50%">
      <img src="docs/media/screenshots/mockup/light/02-topology.jpg#gh-light-mode-only" alt="Topology map of every project on the VPS, grouped by category with roles, RAM, CPU and public domains, and ingress links from the edge gateway">
      <img src="docs/media/screenshots/mockup/dark/02-topology.jpg#gh-dark-mode-only" alt="Topology map of every project on the VPS, grouped by category with roles, RAM, CPU and public domains, and ingress links from the edge gateway">
      <p><strong>Topology map.</strong> Every project on the VPS in isometric or constellation
      view, with roles, live RAM and CPU, public domains and ingress links.</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/media/screenshots/mockup/light/11-containers.jpg#gh-light-mode-only" alt="Containers table grouped by project with state, health, CPU and memory sparklines, ports, uptime and restarts">
      <img src="docs/media/screenshots/mockup/dark/11-containers.jpg#gh-dark-mode-only" alt="Containers table grouped by project with state, health, CPU and memory sparklines, ports, uptime and restarts">
      <p><strong>Containers.</strong> Grouped by project with health, sparklines, ports and
      restarts; tabs for images, volumes, networks and disk usage.</p>
    </td>
    <td width="50%">
      <img src="docs/media/screenshots/mockup/light/21-ingress.jpg#gh-light-mode-only" alt="Ingress and domains table listing hostnames, proxy, listen port, load-balancing strategy and upstream health">
      <img src="docs/media/screenshots/mockup/dark/21-ingress.jpg#gh-dark-mode-only" alt="Ingress and domains table listing hostnames, proxy, listen port, load-balancing strategy and upstream health">
      <p><strong>Ingress &amp; domains.</strong> Every hostname, the proxy that serves it, its
      strategy and how many upstreams are up.</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/media/screenshots/mockup/light/27-host-vitals.jpg#gh-light-mode-only" alt="Host vitals page with CPU, memory, disk and uptime cards and 15-minute charts for CPU, memory and network">
      <img src="docs/media/screenshots/mockup/dark/27-host-vitals.jpg#gh-dark-mode-only" alt="Host vitals page with CPU, memory, disk and uptime cards and 15-minute charts for CPU, memory and network">
      <p><strong>Host vitals.</strong> CPU, memory, root disk, uptime and network in and out.</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/events-dark.png" alt="Events timeline with container restarts, memory alerts, proxy reloads and certificate renewals">
      <p><strong>Events.</strong> Restarts, OOM kills, memory and disk alerts, proxy reloads,
      certificate renewals and audited actions.</p>
    </td>
  </tr>
</table>

## How it works

```mermaid
flowchart LR
  subgraph VPS["Each VPS"]
    D[Docker API] --> A
    S[systemd / journald] --> A
    P["/proc · cgroup v2"] --> A
    X["Nginx · Caddy · HAProxy · Traefik · cloudflared"] --> A
    A[asterism-agent]
  end
  A -- "outbound HTTPS<br/>ConnectRPC stream" --> H
  subgraph Hub["asterism serve"]
    H[ingest] --> B[bus] --> R[ring buffers] --> SV[services]
    SV --> API[ConnectRPC API]
    SV --> UI[embedded React UI]
  end
  API --> CLI[CLI · scripts]
  SV --> MCP[MCP server] --> AI[Claude · IDEs]
  UI --> Browser
```

- **Collectors → bus → store → services → API / UI.** All domain logic lives in one service
  layer, so the web UI, the API and the MCP server return the same answers.
- **The agent only dials out.** `asterism-agent` (about 11 MiB, under 15 MB RSS, 0.1% of a core
  for 50 containers) pushes facts and metrics to the hub; the VPS opens no port and the hub
  holds no SSH key.
- **Protobuf is the contract.** `proto/asterism/v1/` defines every message and RPC; Go and
  TypeScript code is generated with Buf.

The full design, data model and performance budgets are in [docs/BLUEPRINT.md](docs/BLUEPRINT.md).

## Quick start (demo data)

Needs Go 1.27 and Node with pnpm.

```sh
git clone https://github.com/prabhavalabs/asterism.git && cd asterism
(cd web && pnpm install)
make build                                  # web build → embedded → ./bin/asterism

cat > asterism.local.toml <<'EOF'
[collect]
mode = "showcase"

[auth]
admin_email = "admin@example.com"
admin_password = "change-me-before-running"
EOF

./bin/asterism serve --config asterism.local.toml   # open http://127.0.0.1:7700
```

## Choose a mode

Set `[collect] mode` in `asterism.toml`; the hub is the same binary in every mode.

| Mode | How it collects | Choose it when |
|---|---|---|
| `agent` (recommended) | `asterism-agent` on each VPS pushes containers, services, ports, proxies and metrics to the hub | Any real deployment, including a hub on the same VPS (the agent pushes to `http://127.0.0.1:7700`) |
| `ssh` | The hub runs read-only commands on one VPS through your system `ssh` client | You cannot install anything on the VPS |
| `local` | Host metrics of the machine running the hub, no Docker inventory | Trying the UI on a laptop |
| `showcase` | Live host metrics plus a fictional VPS (host identity masked) | Demos, screenshots and UI development |

## Deploy on a VPS

### 1. Run the hub

[`deploy/hub/`](deploy/hub/) has a hardened systemd unit (`asterism.service`: dedicated user,
`ProtectSystem=strict`, memory and CPU caps) and an Nginx site for TLS in front of
`127.0.0.1:7700` (long-lived streams, ACME webroot, optional Cloudflare real-IP).

```toml
# /etc/asterism/asterism.toml
[server]
listen = "127.0.0.1:7700"
behind_tls = true
public_url = "https://monitor.example.com"   # makes link-preview tags absolute
data_dir = "/var/lib/asterism"               # uploaded and cached project icons (StateDirectory)

[auth]
admin_email = "admin@example.com"
password_hash = "<output of: asterism hash-password>"   # Argon2id; never store the plain password
```

The hub keeps its state (SQLite database, `secret.key`, `vapid.json`) in `server.data_dir`. The
systemd unit sets `StateDirectory=asterism`, so point the hub at it:

```toml
[server]
data_dir = "/var/lib/asterism"   # or ASTERISM_DATA_DIR; created 0700, files 0600
```

Back up the whole directory together: `secret.key` decrypts the stored channel secrets, and
`vapid.json` identifies the hub to browsers subscribed to Web Push.

### 2. Enrol and install the agent

Enrolment prints an `asta_` token once and the entry for `asterism.toml`; only its SHA-256
digest is stored.

```sh
asterism agent token create --host prod-1      # add --allow-actions for the hub-side action gate
```

```toml
[collect]
mode = "agent"

[[agents]]
name = "prod-1"
sha256 = "<digest printed by token create>"
machine_id = ""          # optional pin
allow_actions = false    # hub-side per-agent gate
```

Configure the agent in `/etc/asterism/agent.yaml`. Every key except `hub.url` and a token is
optional; `asterism-agent discover` prints the sources it finds and suggested `projects:` rules.

```yaml
version: 1
hub:
  url: https://monitor.example.com     # http:// only for 127.0.0.1 / ::1
  token_file: /etc/asterism/agent.token
host:
  name: prod-1                         # must match --host
sources:
  docker: {endpoint: unix:///var/run/docker.sock}   # or tcp://socket-proxy:2375
projects:
  - {name: shop, category: production, icon: nodedotjs, members: {compose: [shop]}}
actions:
  enabled: false                       # read-only unless you opt in here and on the hub
```

**With systemd.** [`deploy/agent/install.sh`](deploy/agent/install.sh) downloads the release
tarball, unit and checksums, verifies each SHA-256, creates the `asterism-agent` user, installs
the binary, writes the config (only if absent) and the token, and starts the hardened unit. The
token is read from a file or the terminal, never from the command line.

```sh
curl -fsSLo install.sh https://github.com/prabhavalabs/asterism/releases/latest/download/install.sh
sudo sh install.sh --dry-run --hub https://monitor.example.com --token-file ./agent.token --host prod-1
sudo sh install.sh --hub https://monitor.example.com --token-file ./agent.token --host prod-1
```

Other flags: `--version vX.Y.Z`, `--base-url URL`, `--binary PATH` / `--unit PATH`,
`--no-docker-group`, `--no-start`, `--uninstall [--purge]`.

**With Docker Compose.** [`deploy/agent/docker-compose.agent.yml`](deploy/agent/docker-compose.agent.yml)
runs the agent as uid 65532 with a read-only root filesystem and no capabilities, behind a
GET-only Docker socket proxy, so it never holds the raw Docker socket. Start from
[`examples/agent.compose.yaml`](deploy/agent/examples/agent.compose.yaml).

```sh
curl -fsSLO https://raw.githubusercontent.com/prabhavalabs/asterism/main/deploy/agent/docker-compose.agent.yml
curl -fsSLo agent.yaml https://raw.githubusercontent.com/prabhavalabs/asterism/main/deploy/agent/examples/agent.compose.yaml
install -m 0640 /dev/stdin ./agent.token     # paste the asta_ token, then Ctrl-D
DOCKER_GID=$(getent group docker | cut -d: -f3) docker compose -f docker-compose.agent.yml up -d
```

Check a config with `asterism-agent validate --config /etc/asterism/agent.yaml`; the agent
appears under **Settings → Agents** within a few seconds.

## Alerts and notifications

The hub evaluates built-in rules every 15 s in every collector mode: containers that exit
unexpectedly, restart loops, failing health checks, OOM kills, container memory near its limit,
host CPU and memory, disk usage per mount (warning 85%, critical 95%), offline agents, failed
systemd units, and optional event forwarding. Alerts go pending, then firing after the rule's
duration, and resolve when the condition clears; transitions also appear as `alert.firing` and
`alert.resolved` events.

Configure rules on **Alerts → Rules** and channels on **Settings → Notifications**: Slack,
signed JSON webhooks, email over SMTP, browser push (Web Push), Discord and Telegram. Each
channel has a minimum severity, project and rule filters, an hourly rate limit, a resolve
toggle, a test button and a delivery log. Alerts of one project that fire within 30 s are sent
together, still-firing alerts are re-sent every 4 h, and silences mute matching alerts for a
while. Channel secrets are write-only, encrypted with AES-256-GCM, and never returned by the
API or MCP.

```toml
[alerts]
enabled = true                 # ASTERISM_ALERTS_ENABLED
evaluation_interval = "15s"    # ASTERISM_ALERTS_EVALUATION_INTERVAL
# allow_private_targets = false  # let webhooks reach LAN/loopback receivers
```

Webhook receivers get `asterism.notification.v1` JSON with an
`X-Asterism-Signature: t=<unix>,v1=<hex HMAC-SHA256(secret, "<t>." + body)>` header when a
signing secret is set. Browser push needs HTTPS (or `http://localhost` while developing).

## Ask it from Claude (MCP)

Asterism ships an MCP server with 19 read-only tools. Environment variable values and secrets
are never returned.

| Tool | Answers |
|---|---|
| `overview` | Host vitals, project health, top memory users, recent warnings |
| `list_projects`, `get_project` | Projects with category, health and cost; one project's workloads |
| `list_workloads`, `get_workload` | Workloads by project or role; one workload with ports, edges and events |
| `list_containers`, `get_container` | Containers with state, restarts and usage; full inspect detail |
| `list_ports`, `list_ingress` | Open ports by exposure; reverse-proxy routes and upstreams |
| `list_images`, `list_volumes`, `list_networks`, `disk_usage` | Docker resources and reclaimable space |
| `list_events` | Lifecycle events, alerts and audited actions |
| `list_alerts` | Firing and pending alerts (or recent history) from the alert rules |
| `tail_logs`, `top`, `query_metrics`, `get_topology` | Logs, top consumers, metric statistics, the service graph |

Create a read-only token on the hub and store it where `asterism mcp` looks for it:

```sh
asterism token generate --name mcp --scope read     # paste the [[auth.tokens]] entry into asterism.toml
sudo install -m 0600 /dev/stdin /etc/asterism/mcp.token   # paste the token, then Ctrl-D
```

**Over SSH (stdio).** Nothing to expose: the client starts `asterism mcp` on the VPS, which calls
the local hub.

```sh
claude mcp add asterism -- ssh my-vps asterism mcp
```

**Over HTTPS (Streamable HTTP).** The hub serves stateless MCP at `/mcp` for bearer tokens with
the `read` scope; browser session cookies are refused.

```sh
claude mcp add --transport http asterism https://monitor.example.com/mcp \
  --header "Authorization: Bearer $ASTERISM_TOKEN"
```

Then ask things like *"Which containers restarted today and why?"*, *"What is using the most
memory?"* or *"Which Docker images and volumes are unused?"*.

## Use it from the terminal (CLI)

The same binary has terminal views. They call the running hub's API, so they work on the VPS
itself or from a laptop pointed at it.

```sh
asterism status                          # host vitals and projects grouped by category
asterism top [--by cpu|mem]              # live view, refreshed every second (c / m / tab, q to quit)
asterism ps [--project shop] [--role database]
asterism ports [--exposure public]
asterism ingress                         # Nginx / Caddy / Traefik / Cloudflare Tunnel routes and upstreams
asterism logs <workload> [-f] [--grep ERR] [--tail 200]
asterism topo [--around ctr:api|proj:shop] [--depth 2]
asterism events [--since 1h] [--severity warning]
```

**Connection.** The hub address comes from `--server`, then `ASTERISM_URL`, then
`http://<server.listen>` from the config (`--config`, which also honours `ASTERISM_LISTEN`),
defaulting to `http://127.0.0.1:7700`. The views need a read-scoped token, taken from `--token`,
`--token-file`, `ASTERISM_TOKEN`, or `/etc/asterism/mcp.token` when it is readable:

```sh
asterism token generate --name cli --scope read      # paste the [[auth.tokens]] entry into asterism.toml
export ASTERISM_TOKEN=ast_...                        # restart the hub after editing the config
asterism status
```

If the hub is not running the views say so (`daemon not reachable at …; start asterism serve or
set --server`); they do not collect data in-process yet.

**Output.** Tables are coloured on a terminal and plain when piped or when `NO_COLOR` is set
(`--no-color` forces it). `--json` prints the API response as protojson with proto field names:
list commands merge every page into one response, `events` keeps the API's newest-first order,
`logs -f --json` prints one `LogLine` per line, and `top --json` prints
`{"by", "host", "workloads"}`. Text from the hub is stripped of control characters before it
reaches the terminal, and log lines arrive already redacted.

## Security model

- **Read-only by default.** Container actions need `[actions] allow_actions = true`, an
  `actions`-scoped caller and, through an agent, `allow_actions` on the `[[agents]]` entry and
  in `agent.yaml`. Every attempt, including refusals, is audited.
- **Secrets stay on the host.** Environment values are dropped on the agent; labels, arguments
  and log lines are redacted before they leave it and again on the hub. Argument redaction is
  program-aware (`redis-cli -a`, `mysql -p…`, `curl -u`, `--password`, URL userinfo, `sh -c`
  scripts) while `docker run -p 8080:80` and `ssh -p` stay readable.
- **Outbound-only agent.** TLS is required except to loopback; SPKI pins, a private CA and
  mTLS are supported. It prefers an HTTP/2 bidi stream and falls back to unary calls through
  HTTP/1.1 proxies.
- **Ingest-only tokens.** An agent token can push data for its own host and nothing else.
- **Hardened web session.** Argon2id password hashes, `HttpOnly` + `SameSite=Strict` cookies,
  `Secure` behind TLS. Sessions last 30 days idle (`session_ttl_hours`), survive restarts,
  and are stored only as SHA-256 digests; changing the admin email or password signs every
  browser out.
- **Contained favicon fetching.** Favicons are fetched only from hostnames routed to a project,
  over https, with a connect-time guard against private, loopback and link-local addresses,
  short timeouts, size caps and at most daily. Icons are served with a sandboxing CSP and
  rendered with `<img>` only; uploads need a browser admin session.
- **Notification secrets are write-only.** Webhook URLs, SMTP passwords, signing secrets and
  bot tokens are sealed with AES-256-GCM (`<data_dir>/secret.key`), shown only as "set", and
  redacted from delivery errors. HTTP channels refuse private, loopback and link-local targets
  (checked at connect time) and never follow redirects. Only an admin browser session can
  change alert or channel settings, and every change is audited.
- **No pprof in releases.** Profiling exists only in builds with `-tags pprof`.

## Agent footprint

Binary and image size are CI gates; the rest is measured with `make agent-footprint`.

| | Budget | Measured |
|---|---|---|
| Binary (stripped) | ≤ 11 MiB | 10.76 MiB linux/amd64, 10.00 MiB linux/arm64 |
| Container image | ≤ 12 MB | CI gate (`make agent-image-size`) |
| Memory (steady RSS, 50 containers) | ≤ 15 MB | 13.02 MB |
| CPU (50 containers) | ≤ 0.5% of one core | 0.090% |
| Network to the hub (50 containers) | ≤ 2 KB/s | 153 B/s |

## Roadmap

Releases and their changes are listed in [`CHANGELOG.md`](CHANGELOG.md); the current release is
[v0.1.0](https://github.com/prabhavalabs/asterism/releases/tag/v0.1.0).

| Milestone | Scope | Status |
|---|---|---|
| M0–M2 | Contracts, embedded SPA, host and Docker inventory, projects, ports, ingress discovery, isometric portal, guarded container actions, server-side pagination, `asterism-agent` | Done |
| M3 | MCP server (stdio + stateless Streamable HTTP, 19 read-only tools) | Done |
| M3 | CLI views (`status`, `top`, `ps`, `ports`, `ingress`, `logs`, `topo`, `events`) | Done |
| M4 | SQLite store (started: alert state, channels, silences); history tiers, downsampling, range queries | In progress |
| M5 | Alert rules and notification channels | Done |
| M5 | Observed TCP topology, `diagnose` | Planned |
| M6 | Release packaging (GoReleaser), install docs, public launch | Planned |

## Development

```sh
make dev     # Go (air) + Vite with proxy
make gen     # buf generate (Go + TypeScript)
make lint    # golangci-lint + eslint + tsc --noEmit
make test    # go test ./... + vitest
make build   # web build → embed → ./bin/asterism
make agent   # static asterism-agent binary
```

```text
asterism/
├── proto/asterism/v1/   # Protobuf contracts (source of truth)
├── cmd/asterism/        # Hub: serve, mcp, CLI views, agent token create, token generate, hash-password
├── cmd/asterism-agent/  # Agent: run, validate, discover
├── internal/
│   ├── agent/           # Agent collectors, Docker API client, procfs, actions
│   ├── collect/         # Hub-side sources: host, agent ingest, ssh bridge, showcase
│   ├── bus/             # Bounded in-process pub/sub
│   ├── store/           # Ring buffers and event log
│   ├── service/         # Domain logic shared by every interface
│   ├── api/             # ConnectRPC handlers
│   ├── mcp/             # MCP tools over the same services (stdio + HTTP)
│   ├── cli/             # Terminal views (status, top, ps, ports, ingress, logs, topo, events)
│   ├── apiclient/       # ConnectRPC client shared by the CLI and `asterism mcp`
│   ├── auth/            # Sessions and scoped bearer tokens
│   ├── config/          # TOML + environment configuration
│   └── web/             # Embedded SPA handler
├── web/                 # Vite + React 19 + TypeScript UI
├── deploy/              # Hub (systemd, Nginx) and agent (systemd, Compose, Docker) configs
├── docs/                # Blueprint, brand assets, screenshots
└── scripts/             # Brand generator, agent integration and footprint tooling
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the branching model, commit conventions and
pull-request standards.

## License

Licensed under the [Apache License 2.0](LICENSE).
