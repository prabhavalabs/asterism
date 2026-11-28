import { describe, expect, it } from "vitest";
import { indexPublicUrls, isPublicHostname, routeUrl } from "./publicUrls";

type Route = Parameters<typeof indexPublicUrls>[0][number];

function route(over: Partial<Route> & Pick<Route, "hostnames">): Route {
  return {
    tls: true,
    listenPort: 443,
    pathPrefix: "/",
    upstreams: [],
    ...over,
  } as Route;
}

const up = (workloadId: string) => ({ workloadId }) as Route["upstreams"][number];

describe("isPublicHostname", () => {
  it.each(["shop.example.com", "api.thulawanews.com", "WWW.Example.org"])("accepts %s", (h) => {
    expect(isPublicHostname(h)).toBe(true);
  });
  it.each(["_", "", "localhost", "*.example.com", "178.104.111.17", "internal", "~^api\\.", "[::1]"])("rejects %s", (h) => {
    expect(isPublicHostname(h)).toBe(false);
  });
});

describe("routeUrl", () => {
  it("uses https for TLS routes and drops the default port", () => {
    expect(routeUrl(route({ hostnames: [] }), "Shop.example.com").url).toBe("https://shop.example.com");
  });

  it("keeps a non-default port and a plain path prefix", () => {
    const r = routeUrl(route({ hostnames: [], tls: false, listenPort: 8080, pathPrefix: "/api/" }), "a.example.com");
    expect(r).toMatchObject({ url: "http://a.example.com:8080/api", label: "a.example.com/api", tls: false });
  });

  it("ignores regex locations", () => {
    expect(routeUrl(route({ hostnames: [], pathPrefix: "~ ^/(img|css)" }), "a.example.com").url).toBe("https://a.example.com");
  });
});

describe("indexPublicUrls", () => {
  it("maps every upstream workload to the route's openable hostnames, sorted and deduplicated", () => {
    const index = indexPublicUrls([
      route({ hostnames: ["www.shop.com", "shop.com", "_"], upstreams: [up("ctr:web"), up("ctr:admin")] }),
      route({ hostnames: ["shop.com"], upstreams: [up("ctr:web")] }),
      route({ hostnames: ["api.shop.com"], tls: false, listenPort: 80, upstreams: [up("ctr:api"), up("")] }),
    ]);
    expect(index.get("ctr:web")?.map((u) => u.url)).toEqual(["https://shop.com", "https://www.shop.com"]);
    expect(index.get("ctr:admin")?.map((u) => u.url)).toEqual(["https://shop.com", "https://www.shop.com"]);
    expect(index.get("ctr:api")?.map((u) => u.url)).toEqual(["http://api.shop.com"]);
    expect(index.has("")).toBe(false);
  });

  it("lists apex domains before subdomains", () => {
    const index = indexPublicUrls([route({ hostnames: ["admin.news.com", "news.com", "api.news.com"], upstreams: [up("ctr:web")] })]);
    expect(index.get("ctr:web")?.map((u) => u.hostname)).toEqual(["news.com", "admin.news.com", "api.news.com"]);
  });

  it("skips routes with no public hostname", () => {
    expect(indexPublicUrls([route({ hostnames: ["_", "10.0.0.2"], upstreams: [up("ctr:x")] })]).size).toBe(0);
  });
});
