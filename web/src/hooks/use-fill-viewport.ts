import { useLayoutEffect, useState, type RefObject } from "react";

export interface FillViewportOptions {
  /** Space kept below the element at the bottom of the window, in px. */
  bottomGap?: number;
  /** Height floor, in px; below it the page scrolls instead. */
  min?: number;
}

/**
 * Height that makes the element end at the bottom of the window when the page
 * is scrolled to the top: window height minus the element's offset from the
 * top of the document. Used to let a canvas take all the room left under a
 * page header, so the whole diagram is visible without scrolling. Recomputed
 * when the window or the content above the element resizes.
 */
export function useFillViewportHeight(ref: RefObject<HTMLElement | null>, { bottomGap = 24, min = 560 }: FillViewportOptions = {}): number {
  const [height, setHeight] = useState(min);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      setHeight(Math.max(min, Math.floor(window.innerHeight - top - bottomGap)));
    };
    measure();
    // The element's own height does not move its top, so observing the
    // content above it (the page column) cannot loop.
    const observer = new ResizeObserver(measure);
    if (el.parentElement) observer.observe(el.parentElement);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [ref, bottomGap, min]);

  return height;
}
