import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { findDeadSpace } from "./layoutAudit";

/*
 * jsdom has no layout, so each element declares its box as
 * data-box="top,height" (width is fixed at 400) and getBoundingClientRect
 * reads it back.
 */
function rect(top: number, height: number): DOMRect {
  return { top, bottom: top + height, height, width: 400, left: 0, right: 400, x: 0, y: top, toJSON: () => ({}) } as DOMRect;
}

beforeEach(() => {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const box = this.getAttribute("data-box");
    if (!box) return rect(0, 0);
    const [top, height] = box.split(",").map(Number);
    return rect(top, height);
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

function card(height: number, inner: string): string {
  return `<div data-slot="card" data-box="0,${height}">
    <div data-slot="card-header" data-box="0,44"><div data-slot="card-title" data-box="10,20">Services</div></div>
    <div data-slot="section-card-body" data-box="44,${height - 44}">${inner}</div>
  </div>`;
}

describe("findDeadSpace", () => {
  it("reports a card whose content stops far above its bottom", () => {
    document.body.innerHTML = card(600, `<p data-box="44,40">one row</p><p data-box="84,40">two rows</p>`);
    const findings = findDeadSpace();
    expect(findings.map(({ label, gap }) => ({ label, gap }))).toEqual([{ label: "Services", gap: 476 }]);
  });

  it("accepts a card filled to within the threshold", () => {
    document.body.innerHTML = card(200, `<p data-box="44,40">one</p><p data-box="84,80">two</p>`);
    expect(findDeadSpace()).toEqual([]);
  });

  it("exempts cards showing an empty state", () => {
    document.body.innerHTML = card(600, `<div data-slot="empty-state" data-box="200,120"><p data-box="240,20">Nothing</p></div>`);
    expect(findDeadSpace()).toEqual([]);
  });

  it("exempts cards inside an ignored region", () => {
    document.body.innerHTML = `<div data-layout-audit="ignore">${card(600, `<p data-box="44,40">row</p>`)}</div>`;
    expect(findDeadSpace()).toEqual([]);
  });

  it("skips small tiles", () => {
    document.body.innerHTML = card(100, `<p data-box="44,10">tiny</p>`);
    expect(findDeadSpace()).toEqual([]);
  });

  it("counts a follower scroll body as filling the card", () => {
    document.body.innerHTML = card(
      600,
      `<div data-slot="card-fill" data-box="44,556"><div style="position:absolute" data-box="44,556"><p data-box="44,40">row</p></div></div>`,
    );
    expect(findDeadSpace()).toEqual([]);
  });
});
