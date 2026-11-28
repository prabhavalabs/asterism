/*
 * Dead-space audit for card layouts.
 *
 * A card whose content ends well above its bottom edge shows an empty band:
 * usually a short card stretched to the height of a taller neighbour in a
 * multi-column row. findDeadSpace measures every card's trailing empty band;
 * startLayoutAudit runs it in development on every layout change, outlines
 * offending cards and logs them, so the pattern is caught while a feature is
 * being built rather than in review.
 *
 * Exempt by design: cards showing an empty or error state (centred in the
 * space on purpose), the topology canvas, and anything inside an element with
 * data-layout-audit="ignore".
 */

/** Trailing empty space above which a card is reported, in CSS pixels. */
export const DEAD_SPACE_THRESHOLD = 48;

/** Cards shorter or narrower than this are chips and tiles, not layout cells. */
const MIN_CARD_SIZE = 120;

const CARD_SELECTOR = '[data-slot="card"]';
const EXEMPT_SELECTOR = [
  '[data-slot="empty-state"]',
  '[data-slot="error-state"]',
  '[data-slot="portal-canvas"]',
  '[data-layout-audit="ignore"]',
].join(", ");

/** Elements whose box is content even when they have no element children. */
const LEAF_TAGS = new Set(["svg", "img", "canvas", "input", "button", "textarea", "select", "video"]);

export interface DeadSpaceFinding {
  card: HTMLElement;
  /** The card's title, or the start of its text, to name it in logs. */
  label: string;
  /** Empty band between the last content and the card's bottom padding, in px. */
  gap: number;
}

function isLeaf(el: Element): boolean {
  if (LEAF_TAGS.has(el.tagName.toLowerCase())) return true;
  if (el.children.length === 0) return true;
  for (const node of el.childNodes) {
    if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) return true;
  }
  return false;
}

/** Bottom edge of the lowest visible content box inside `root`, or -Infinity. */
function contentBottom(root: Element): number {
  let bottom = Number.NEGATIVE_INFINITY;
  const walk = (el: Element) => {
    for (const child of el.children) {
      const rect = child.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      const style = getComputedStyle(child);
      if (style.visibility === "hidden" || style.position === "absolute" || style.position === "fixed") {
        // A follower (absolutely positioned scroll body) fills the card by
        // design; count its box as content.
        if (style.position === "absolute" && child.closest('[data-slot="card-fill"]')) {
          bottom = Math.max(bottom, rect.bottom);
        }
        continue;
      }
      if (isLeaf(child)) bottom = Math.max(bottom, rect.bottom);
      if (!LEAF_TAGS.has(child.tagName.toLowerCase())) walk(child);
    }
  };
  walk(root);
  return bottom;
}

function labelOf(card: HTMLElement): string {
  const title = card.querySelector('[data-slot="card-title"]')?.textContent?.trim();
  return title || (card.textContent ?? "").trim().slice(0, 40) || "(untitled card)";
}

/** Cards under `root` whose content ends more than `threshold` px above their bottom. */
export function findDeadSpace(root: ParentNode = document, threshold = DEAD_SPACE_THRESHOLD): DeadSpaceFinding[] {
  const findings: DeadSpaceFinding[] = [];
  for (const card of root.querySelectorAll<HTMLElement>(CARD_SELECTOR)) {
    const rect = card.getBoundingClientRect();
    if (rect.height < MIN_CARD_SIZE || rect.width < MIN_CARD_SIZE) continue;
    if (card.closest('[data-layout-audit="ignore"]') || card.querySelector(EXEMPT_SELECTOR)) continue;
    const bottom = contentBottom(card);
    if (!Number.isFinite(bottom)) continue;
    const padding = Number.parseFloat(getComputedStyle(card).paddingBottom) || 0;
    const gap = Math.round(rect.bottom - padding - bottom);
    if (gap > threshold) findings.push({ card, label: labelOf(card), gap });
  }
  return findings;
}

const MARK = "data-layout-dead-space";

declare global {
  interface Window {
    /** Development only: re-run the dead-space audit and return its findings. */
    __asterismLayoutAudit?: () => { label: string; gap: number }[];
  }
}

/**
 * Development only. Re-audits after DOM and size changes, outlines offending
 * cards (see the [data-layout-dead-space] rule in tokens.css) and warns once
 * per card and size. Returns a function that stops the audit.
 */
export function startLayoutAudit(): () => void {
  const reported = new Set<string>();
  let timer: ReturnType<typeof setTimeout> | undefined;

  const run = () => {
    timer = undefined;
    const findings = findDeadSpace();
    const flagged = new Set(findings.map((f) => f.card));
    for (const el of document.querySelectorAll<HTMLElement>(`[${MARK}]`)) {
      if (!flagged.has(el)) el.removeAttribute(MARK);
    }
    for (const f of findings) {
      f.card.setAttribute(MARK, String(f.gap));
      const key = `${location.pathname}${location.search}|${f.label}|${f.gap}`;
      if (reported.has(key)) continue;
      reported.add(key);
      console.warn(
        `[layout] "${f.label}" ends with ${f.gap}px of empty space (limit ${DEAD_SPACE_THRESHOLD}px). ` +
          "Stack the cards full width, flow items inside one card, or let a feed follow its neighbour with CardFill.",
        f.card,
      );
    }
    return findings;
  };

  const schedule = () => {
    if (timer === undefined) timer = setTimeout(run, 400);
  };

  window.__asterismLayoutAudit = () => run().map(({ label, gap }) => ({ label, gap }));
  const mutations = new MutationObserver(schedule);
  mutations.observe(document.body, { childList: true, subtree: true, characterData: true });
  window.addEventListener("resize", schedule);
  schedule();

  return () => {
    mutations.disconnect();
    window.removeEventListener("resize", schedule);
    if (timer !== undefined) clearTimeout(timer);
    delete window.__asterismLayoutAudit;
  };
}
