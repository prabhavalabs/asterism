import { useQuery } from "@tanstack/react-query";
import type { IngressRoute } from "@/gen/asterism/v1/asterism_pb";
import { inventoryClient } from "@/lib/rpc";

/** One public address a workload answers on, taken from an ingress route. */
export interface PublicUrl {
  /** Absolute URL to open, e.g. `https://shop.example.com/api`. */
  url: string;
  /** Hostname plus any path, without the scheme: what the menu shows. */
  label: string;
  hostname: string;
  tls: boolean;
}

const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;

/**
 * Hostnames a browser can open. Drops catch-alls (`_`, `*.example.com`),
 * bare IPs, `localhost` and anything without a dot (internal names).
 */
export function isPublicHostname(hostname: string): boolean {
  const h = hostname.trim().toLowerCase();
  if (!h || h === "_" || h === "localhost" || h.includes("*") || h.startsWith("~")) return false;
  if (!h.includes(".") || IPV4.test(h) || h.includes(":")) return false;
  return true;
}

/** A plain path prefix (`/api`); regex and named locations are not openable. */
function openablePath(prefix: string): string {
  if (!prefix || prefix === "/") return "";
  if (!prefix.startsWith("/") || /[\\^$*+?()[\]{}|~@=]/.test(prefix)) return "";
  return prefix.endsWith("/") ? prefix.slice(0, -1) : prefix;
}

/** URL for a hostname on a route: https when the route terminates TLS, the port only when it is not the default. */
export function routeUrl(route: Pick<IngressRoute, "tls" | "listenPort" | "pathPrefix">, hostname: string): PublicUrl {
  const scheme = route.tls || route.listenPort === 443 ? "https" : "http";
  const defaultPort = scheme === "https" ? 443 : 80;
  const port = route.listenPort && route.listenPort !== defaultPort ? `:${route.listenPort}` : "";
  const path = openablePath(route.pathPrefix);
  const host = hostname.trim().toLowerCase();
  return { url: `${scheme}://${host}${port}${path}`, label: `${host}${path}`, hostname: host, tls: scheme === "https" };
}

/**
 * Public URLs per workload id (`ctr:<name>`), from every ingress route that
 * has the workload as an upstream. A route lists its hostnames once per
 * upstream, so a server block shared by several containers lists them all.
 * Apex domains come first (fewest labels), then by name; deduplicated by URL.
 */
export function indexPublicUrls(routes: readonly Pick<IngressRoute, "hostnames" | "tls" | "listenPort" | "pathPrefix" | "upstreams">[]): Map<string, PublicUrl[]> {
  const byWorkload = new Map<string, Map<string, PublicUrl>>();
  for (const route of routes) {
    const urls = route.hostnames.filter(isPublicHostname).map((h) => routeUrl(route, h));
    if (urls.length === 0) continue;
    for (const upstream of route.upstreams) {
      if (!upstream.workloadId) continue;
      const seen = byWorkload.get(upstream.workloadId) ?? new Map<string, PublicUrl>();
      for (const u of urls) if (!seen.has(u.url)) seen.set(u.url, u);
      byWorkload.set(upstream.workloadId, seen);
    }
  }
  const out = new Map<string, PublicUrl[]>();
  for (const [id, urls] of byWorkload) {
    out.set(
      id,
      [...urls.values()].sort(
        (a, b) => depth(a.hostname) - depth(b.hostname) || a.hostname.localeCompare(b.hostname) || a.url.localeCompare(b.url),
      ),
    );
  }
  return out;
}

function depth(hostname: string): number {
  return hostname.split(".").length;
}

const PAGE_SIZE = 200;
const MAX_PAGES = 10;

async function fetchAllRoutes(): Promise<IngressRoute[]> {
  const routes: IngressRoute[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const res = await inventoryClient.listIngress({ page: { page, pageSize: PAGE_SIZE } });
    routes.push(...res.routes);
    if (!res.pageInfo || page >= res.pageInfo.totalPages) break;
  }
  return routes;
}

const EMPTY: readonly PublicUrl[] = [];

/**
 * Public URLs of one workload. Every caller shares one cached ingress
 * listing, so a table of rows costs a single request.
 */
export function usePublicUrls(workloadId: string): readonly PublicUrl[] {
  const query = useQuery({
    queryKey: ["ingress", "public-urls"],
    queryFn: fetchAllRoutes,
    select: indexPublicUrls,
    staleTime: 60_000,
    refetchInterval: 60_000,
  });
  return query.data?.get(workloadId) ?? EMPTY;
}
