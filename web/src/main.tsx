import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/outfit";
import "@fontsource-variable/oxanium";
import "@fontsource-variable/geist-mono";
import "./styles/tokens.css";
import { initTheme } from "./lib/theme";
import { App } from "./App";

initTheme();

// Development only: outline cards that end with a band of empty space (see
// lib/layoutAudit.ts). Tree-shaken from production builds.
if (import.meta.env.DEV) {
  void import("./lib/layoutAudit").then(({ startLayoutAudit }) => startLayoutAudit());
}

const rootEl = document.getElementById("root");
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
