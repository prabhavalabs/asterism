# Screenshots

Screenshots of every Asterism page in the dark and light themes, for the
documentation, the website and social posts.

The data is mock data modelled on a real deployment: project, container,
domain, host, image and account names are fictional (for example
`harbor-news`, `northwind.dev`, `atlas-vps`), and real project icons are
replaced by monograms. Metrics and counts are representative values.

![Project architecture, dark theme](mockup/dark/07-project-architecture.jpg)

## Formats

| Folder | Size | Use |
|---|---|---|
| `app/<theme>/` | 3024 × 1800 PNG | The app alone at MacBook Pro Retina scale (1512 × 900 at 2×). Documentation and README images. |
| `mockup/<theme>/` | 3408 × 2192 JPEG | The app in a Safari-style window on the Sigiriya moonstone backdrop. Blog posts and the website. |
| `social/16x9/<theme>/` | 2400 × 1350 JPEG | Landscape posts (X, LinkedIn, link previews). Key pages only. |
| `social/4x5/<theme>/` | 2160 × 2700 JPEG | Portrait posts (LinkedIn, Instagram). Key pages only. |

Dark-theme mockups use a lighter backdrop mask and light-theme mockups a
darker one, so the window always stands out. The backdrop sources are in
[`../backdrops/`](../backdrops/).

## Pages

| Page | App | Mockup |
|---|---|---|
| Dashboard: host vitals, live telemetry and the VPS architecture map | [dark](app/dark/01-dashboard.png) · [light](app/light/01-dashboard.png) | [dark](mockup/dark/01-dashboard.jpg) · [light](mockup/light/01-dashboard.jpg) |
| Topology map, isometric view of every project | [dark](app/dark/02-topology.png) · [light](app/light/02-topology.png) | [dark](mockup/dark/02-topology.jpg) · [light](mockup/light/02-topology.jpg) |
| Topology map, constellation view | [dark](app/dark/03-topology-constellation.png) · [light](app/light/03-topology-constellation.png) | [dark](mockup/dark/03-topology-constellation.jpg) · [light](mockup/light/03-topology-constellation.jpg) |
| Projects: totals and memory cost ranking | [dark](app/dark/04-projects.png) · [light](app/light/04-projects.png) | [dark](mockup/dark/04-projects.jpg) · [light](mockup/light/04-projects.jpg) |
| Projects as cards | [dark](app/dark/05-projects-grid.png) · [light](app/light/05-projects-grid.png) | [dark](mockup/dark/05-projects-grid.jpg) · [light](mockup/light/05-projects-grid.jpg) |
| Projects as a sortable table | [dark](app/dark/06-projects-list.png) · [light](app/light/06-projects-list.png) | [dark](mockup/dark/06-projects-list.jpg) · [light](mockup/light/06-projects-list.jpg) |
| Project detail: architecture map | [dark](app/dark/07-project-architecture.png) · [light](app/light/07-project-architecture.png) | [dark](mockup/dark/07-project-architecture.jpg) · [light](mockup/light/07-project-architecture.jpg) |
| Project detail: services | [dark](app/dark/08-project-services.png) · [light](app/light/08-project-services.png) | [dark](mockup/dark/08-project-services.jpg) · [light](mockup/light/08-project-services.jpg) |
| Project detail: domains and routing | [dark](app/dark/09-project-routing.png) · [light](app/light/09-project-routing.png) | [dark](mockup/dark/09-project-routing.jpg) · [light](mockup/light/09-project-routing.jpg) |
| Workload inspector | [dark](app/dark/10-workload-inspector.png) · [light](app/light/10-workload-inspector.png) | [dark](mockup/dark/10-workload-inspector.jpg) · [light](mockup/light/10-workload-inspector.jpg) |
| Containers grouped by project with live usage | [dark](app/dark/11-containers.png) · [light](app/light/11-containers.png) | [dark](mockup/dark/11-containers.jpg) · [light](mockup/light/11-containers.jpg) |
| Container row menu with public URLs | [dark](app/dark/12-containers-public-urls.png) · [light](app/light/12-containers-public-urls.png) | [dark](mockup/dark/12-containers-public-urls.jpg) · [light](mockup/light/12-containers-public-urls.jpg) |
| Container detail: live charts | [dark](app/dark/13-container-overview.png) · [light](app/light/13-container-overview.png) | [dark](mockup/dark/13-container-overview.jpg) · [light](mockup/light/13-container-overview.jpg) |
| Container detail: configuration | [dark](app/dark/14-container-config.png) · [light](app/light/14-container-config.png) | [dark](mockup/dark/14-container-config.jpg) · [light](mockup/light/14-container-config.jpg) |
| Docker images | [dark](app/dark/16-images.png) · [light](app/light/16-images.png) | [dark](mockup/dark/16-images.jpg) · [light](mockup/light/16-images.jpg) |
| Docker volumes | [dark](app/dark/17-volumes.png) · [light](app/light/17-volumes.png) | [dark](mockup/dark/17-volumes.jpg) · [light](mockup/light/17-volumes.jpg) |
| Docker networks | [dark](app/dark/18-networks.png) · [light](app/light/18-networks.png) | [dark](mockup/dark/18-networks.jpg) · [light](mockup/light/18-networks.jpg) |
| Docker disk usage | [dark](app/dark/19-disk-usage.png) · [light](app/light/19-disk-usage.png) | [dark](mockup/dark/19-disk-usage.jpg) · [light](mockup/light/19-disk-usage.jpg) |
| Listening ports by exposure | [dark](app/dark/20-ports.png) · [light](app/light/20-ports.png) | [dark](mockup/dark/20-ports.jpg) · [light](mockup/light/20-ports.jpg) |
| Ingress domains table | [dark](app/dark/21-ingress.png) · [light](app/light/21-ingress.png) | [dark](mockup/dark/21-ingress.jpg) · [light](mockup/light/21-ingress.jpg) |
| Ingress route cards | [dark](app/dark/22-ingress-routes.png) · [light](app/light/22-ingress-routes.png) | [dark](mockup/dark/22-ingress-routes.jpg) · [light](mockup/light/22-ingress-routes.jpg) |
| Alerts | [dark](app/dark/23-alerts.png) · [light](app/light/23-alerts.png) | [dark](mockup/dark/23-alerts.jpg) · [light](mockup/light/23-alerts.jpg) |
| Alert rules | [dark](app/dark/24-alert-rules.png) · [light](app/light/24-alert-rules.png) | [dark](mockup/dark/24-alert-rules.jpg) · [light](mockup/light/24-alert-rules.jpg) |
| Events | [dark](app/dark/25-events.png) · [light](app/light/25-events.png) | [dark](mockup/dark/25-events.jpg) · [light](mockup/light/25-events.jpg) |
| Audit log | [dark](app/dark/26-audit-log.png) · [light](app/light/26-audit-log.png) | [dark](mockup/dark/26-audit-log.jpg) · [light](mockup/light/26-audit-log.jpg) |
| Host vitals | [dark](app/dark/27-host-vitals.png) · [light](app/light/27-host-vitals.png) | [dark](mockup/dark/27-host-vitals.jpg) · [light](mockup/light/27-host-vitals.jpg) |
| Settings | [dark](app/dark/28-settings.png) · [light](app/light/28-settings.png) | [dark](mockup/dark/28-settings.jpg) · [light](mockup/light/28-settings.jpg) |
| Notification channels | [dark](app/dark/29-notifications.png) · [light](app/light/29-notifications.png) | [dark](mockup/dark/29-notifications.jpg) · [light](mockup/light/29-notifications.jpg) |
| API and MCP connection details | [dark](app/dark/30-api-mcp.png) · [light](app/light/30-api-mcp.png) | [dark](mockup/dark/30-api-mcp.jpg) · [light](mockup/light/30-api-mcp.jpg) |
| Sign in | [dark](app/dark/31-login.png) · [light](app/light/31-login.png) | [dark](mockup/dark/31-login.jpg) · [light](mockup/light/31-login.jpg) |

## Social sizes

| Page | 16:9 | 4:5 |
|---|---|---|
| Dashboard: host vitals, live telemetry and the VPS architecture map | [dark](social/16x9/dark/01-dashboard.jpg) · [light](social/16x9/light/01-dashboard.jpg) | [dark](social/4x5/dark/01-dashboard.jpg) · [light](social/4x5/light/01-dashboard.jpg) |
| Topology map, isometric view of every project | [dark](social/16x9/dark/02-topology.jpg) · [light](social/16x9/light/02-topology.jpg) | [dark](social/4x5/dark/02-topology.jpg) · [light](social/4x5/light/02-topology.jpg) |
| Projects as a sortable table | [dark](social/16x9/dark/06-projects-list.jpg) · [light](social/16x9/light/06-projects-list.jpg) | [dark](social/4x5/dark/06-projects-list.jpg) · [light](social/4x5/light/06-projects-list.jpg) |
| Project detail: architecture map | [dark](social/16x9/dark/07-project-architecture.jpg) · [light](social/16x9/light/07-project-architecture.jpg) | [dark](social/4x5/dark/07-project-architecture.jpg) · [light](social/4x5/light/07-project-architecture.jpg) |
| Containers grouped by project with live usage | [dark](social/16x9/dark/11-containers.jpg) · [light](social/16x9/light/11-containers.jpg) | [dark](social/4x5/dark/11-containers.jpg) · [light](social/4x5/light/11-containers.jpg) |
| Container row menu with public URLs | [dark](social/16x9/dark/12-containers-public-urls.jpg) · [light](social/16x9/light/12-containers-public-urls.jpg) | [dark](social/4x5/dark/12-containers-public-urls.jpg) · [light](social/4x5/light/12-containers-public-urls.jpg) |
| Ingress domains table | [dark](social/16x9/dark/21-ingress.jpg) · [light](social/16x9/light/21-ingress.jpg) | [dark](social/4x5/dark/21-ingress.jpg) · [light](social/4x5/light/21-ingress.jpg) |
| Host vitals | [dark](social/16x9/dark/27-host-vitals.jpg) · [light](social/16x9/light/27-host-vitals.jpg) | [dark](social/4x5/dark/27-host-vitals.jpg) · [light](social/4x5/light/27-host-vitals.jpg) |
