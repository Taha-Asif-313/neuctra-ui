"use client";

import { useLayoutEffect, useState, type RefObject } from "react";
import { useIsClient } from "./Portal";

// Space kept between the panel and the viewport edge.
const MARGIN = 8;
// A panel may cover its anchor rather than become shorter than this.
const MIN_HEIGHT = 240;

export type PanelSide = "top" | "bottom" | "left" | "right";

const OPPOSITE = { top: "bottom", bottom: "top", left: "right", right: "left" } as const;

export interface PanelCoords {
  top: number;
  left: number;
  /** The side it ended up on, after flipping. */
  side: PanelSide;
  /** Set as the panel's max-height, with `overflow-y: auto` on the part that may scroll. */
  maxHeight: number;
  /** The anchor's width, for panels that should be as wide as their field. */
  anchorWidth: number;
  /** Centre of the anchor, relative to the panel: where an arrow belongs. */
  arrow: { left: number; top: number };
}

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(value, Math.max(min, max)));

/**
 * Viewport coordinates for a `position: fixed` panel next to its anchor. Flips
 * to the other side when it doesn't fit, never leaves the viewport, and follows
 * scrolling, resizing and changes in the size of either element.
 * Null until measured: keep the panel `invisible` till then. Render the panel in
 * a `Portal`, since these are viewport coordinates.
 */
export function useAnchoredPanel(
  open: boolean,
  anchorRef: RefObject<HTMLElement | null>,
  panelRef: RefObject<HTMLElement | null>,
  {
    side = "bottom",
    align = "start",
    gap = 8,
  }: { side?: PanelSide; align?: "start" | "center" | "end"; gap?: number } = {},
) {
  const [coords, setCoords] = useState<PanelCoords | null>(null);
  // A panel that is open from the start only exists once Portal has hydrated.
  const shown = useIsClient() && open;

  useLayoutEffect(() => {
    if (!shown) {
      setCoords(null);
      return;
    }
    const update = () => {
      const anchor = anchorRef.current;
      const panel = panelRef.current;
      if (!anchor || !panel) return;
      const rect = anchor.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      // offset* ignore the entry animation's scale, getBoundingClientRect doesn't.
      const width = panel.offsetWidth;
      // A limit from the consumer's own class, without the inline one set below.
      const inline = panel.style.maxHeight;
      panel.style.maxHeight = "";
      const css = getComputedStyle(panel).maxHeight;
      panel.style.maxHeight = inline;
      const limit = css.endsWith("px") ? parseFloat(css) : Infinity;
      // The height it would like to have, also while max-height holds it back.
      const height = Math.min(
        panel.scrollHeight + panel.offsetHeight - panel.clientHeight,
        limit,
      );

      const space = {
        top: rect.top - gap - MARGIN,
        bottom: vh - rect.bottom - gap - MARGIN,
        left: rect.left - gap - MARGIN,
        right: vw - rect.right - gap - MARGIN,
      };
      const vertical = side === "top" || side === "bottom";
      const needed = vertical ? height : width;
      const flipped = OPPOSITE[side];
      const placed =
        space[side] < needed && space[flipped] > space[side] ? flipped : side;

      const screen = vh - MARGIN * 2;
      const maxHeight = Math.min(
        vertical ? Math.max(space[placed], MIN_HEIGHT) : screen,
        screen,
        limit,
      );
      const shown = Math.min(height, maxHeight);

      const along = (start: number, end: number, size: number) =>
        align === "start"
          ? start
          : align === "end"
            ? end - size
            : (start + end - size) / 2;
      const top = clamp(
        placed === "bottom"
          ? rect.bottom + gap
          : placed === "top"
            ? rect.top - gap - shown
            : along(rect.top, rect.bottom, shown),
        MARGIN,
        vh - MARGIN - shown,
      );
      const left = clamp(
        placed === "right"
          ? rect.right + gap
          : placed === "left"
            ? rect.left - gap - width
            : along(rect.left, rect.right, width),
        MARGIN,
        vw - MARGIN - width,
      );

      const next: PanelCoords = {
        top,
        left,
        side: placed,
        maxHeight,
        anchorWidth: Math.min(rect.width, vw - MARGIN * 2),
        arrow: {
          left: rect.left + rect.width / 2 - left,
          top: rect.top + rect.height / 2 - top,
        },
      };
      setCoords((current) =>
        JSON.stringify(current) === JSON.stringify(next) ? current : next,
      );
    };

    update();
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    if (panelRef.current) observer?.observe(panelRef.current);
    if (anchorRef.current) observer?.observe(anchorRef.current);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
      observer?.disconnect();
    };
  }, [shown, anchorRef, panelRef, side, align, gap]);

  return coords;
}
