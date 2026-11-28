import type * as React from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

/*
 * Multi-column card layouts that always end level: never an empty band under
 * or inside a shorter column.
 *
 * Stretching a short card to its row only moves the gap inside the card, so
 * choose the layout by the shape of the content (lib/layoutAudit.ts reports
 * offenders in development):
 *
 * 1. Fixed-shape cards (stat tiles, property grids, settings rows, charts)
 *    may sit side by side in a CardGrid. Their heights barely differ, and
 *    stretching absorbs the difference.
 * 2. A list whose length comes from data (services, routes, labels, ports)
 *    never shares a row with another data-driven list: give it the full
 *    width, or a tab of its own, and flow its items inside the card
 *    (a responsive grid or CSS columns) when the rows are short.
 * 3. A feed beside a fixed-shape card (recent events next to a chart) wraps
 *    its body in CardFill: it takes its height from the neighbour instead of
 *    setting it, and scrolls.
 *
 * - CardGrid pairs cards row by row. Every cell stretches to the height of
 *   its row and a lone trailing card spans the whole row, so adding or
 *   removing a card never leaves a hole.
 * - CardStack is a column of cards for one CardGrid cell; its last card grows
 *   to fill the cell.
 * - CardFill is a card body that follows the row height and scrolls.
 */

type Breakpoint = "md" | "lg" | "xl";
type Split = "1:1" | "7:5" | "5:7" | "2:1";
type Gap = 3 | 5;

const GRID_COLUMNS: Record<Breakpoint, Record<Split, string>> = {
  md: {
    "1:1": "md:grid-cols-2",
    "7:5": "md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]",
    "5:7": "md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]",
    "2:1": "md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]",
  },
  lg: {
    "1:1": "lg:grid-cols-2",
    "7:5": "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]",
    "5:7": "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]",
    "2:1": "lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]",
  },
  xl: {
    "1:1": "xl:grid-cols-2",
    "7:5": "xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]",
    "5:7": "xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]",
    "2:1": "xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]",
  },
};

const GAPS: Record<Gap, string> = { 3: "gap-3", 5: "gap-5" };

export interface CardGridProps extends React.ComponentProps<"div"> {
  /** Column widths from `breakpoint` up; one column below it. */
  split?: Split;
  breakpoint?: Breakpoint;
  /** 3 inside a page section (12px), 5 between page sections (20px). */
  gap?: Gap;
}

/** Two columns of cards whose rows always end level. */
export function CardGrid({ split = "1:1", breakpoint = "lg", gap = 3, className, ...props }: CardGridProps) {
  return (
    <div
      data-slot="card-grid"
      className={cn(
        "grid min-w-0 grid-cols-1 items-stretch",
        GRID_COLUMNS[breakpoint][split],
        GAPS[gap],
        // A lone trailing card spans the row instead of leaving an empty cell.
        "*:min-w-0 [&>:last-child:nth-child(odd)]:col-span-full",
        className,
      )}
      {...props}
    />
  );
}

export interface CardStackProps extends React.ComponentProps<"div"> {
  gap?: Gap;
}

/** A column of cards inside a CardGrid cell; its last card grows to the row height. */
export function CardStack({ gap = 3, className, ...props }: CardStackProps) {
  return (
    <div
      data-slot="card-stack"
      className={cn("flex min-w-0 flex-col [&>:last-child]:flex-1", GAPS[gap], className)}
      {...props}
    />
  );
}

export interface CardFillProps extends Omit<React.ComponentProps<"div">, "children"> {
  children: React.ReactNode;
  /** Accessible name of the scrolling region. */
  "aria-label": string;
  /** Height floor in the multi-column layout, and the cap when stacked. */
  minHeightClassName?: string;
  maxStackedHeightClassName?: string;
}

/**
 * A card body that takes its height from the grid row instead of setting it,
 * then scrolls: from lg up it is absolutely positioned inside the card, so a
 * feed beside a fixed-shape card ends exactly level with it. Below lg (one
 * column) it is an ordinary scroll area capped at `maxStackedHeightClassName`.
 * The SectionCard body must be a flex column (bodyClassName="flex flex-col").
 */
export function CardFill({
  "aria-label": ariaLabel,
  minHeightClassName = "lg:min-h-60",
  maxStackedHeightClassName = "max-h-[420px]",
  className,
  children,
  ...props
}: CardFillProps) {
  return (
    <div data-slot="card-fill" className={cn("relative flex min-h-0 flex-col lg:flex-1", minHeightClassName, className)} {...props}>
      <ScrollArea
        className="lg:absolute lg:inset-0"
        viewportClassName={cn(maxStackedHeightClassName, "lg:max-h-none")}
        viewportProps={{ tabIndex: 0, "aria-label": ariaLabel }}
      >
        {children}
      </ScrollArea>
    </div>
  );
}
