import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type ProxyOptions } from "vite";

// API origin for `pnpm dev`. Defaults to a local hub; set ASTERISM_API_TARGET to
// point the dev UI at another hub, e.g. a deployed one over an SSH tunnel.
const apiTarget = process.env.ASTERISM_API_TARGET ?? "http://127.0.0.1:7700";

// A hub behind TLS marks its session cookie Secure. The dev server is plain
// HTTP, and browsers drop Secure cookies on any HTTP origin except localhost,
// so strip the flag; otherwise opening the dev UI by IP signs out on reload.
const apiProxy: ProxyOptions = {
  target: apiTarget,
  changeOrigin: false,
  configure: (proxy) => {
    proxy.on("proxyRes", (res) => {
      const cookies = res.headers["set-cookie"];
      if (cookies) res.headers["set-cookie"] = cookies.map((c) => c.replace(/;\s*secure/gi, ""));
    });
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/asterism.v1.": apiProxy,
      "/api/": apiProxy,
      "/mcp": apiProxy,
    },
  },
  build: {
    target: "es2022",
    rollupOptions: {
      output: {
        // Rollup moves a manual chunk's unassigned dependencies into it, so
        // React and the CJS helpers get their own chunk; otherwise they land
        // in `xyflow` and the entry preloads the whole graph library.
        manualChunks(id) {
          if (
            /\/node_modules\/(react|react-dom|scheduler|use-sync-external-store)\//.test(id) ||
            id.includes("commonjsHelpers")
          ) {
            return "react";
          }
          if (id.includes("/node_modules/@xyflow/")) return "xyflow";
          if (id.includes("/node_modules/uplot/") || id.includes("/node_modules/recharts/")) return "charts";
          return undefined;
        },
      },
    },
  },
});
