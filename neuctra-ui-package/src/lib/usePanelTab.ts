"use client";

import { useEffect, type RefObject } from "react";
import { getTabbable, nextTabbable } from "./tabbable";

/**
 * Lets Tab treat a portaled, non-modal panel as if it came right after its
 * trigger: Tab on the trigger enters the panel, Tab on the last control goes on
 * to whatever follows the trigger, Shift+Tab on the first returns to it.
 */
export const usePanelTab = (
  open: boolean,
  triggerRef: RefObject<HTMLElement | null>,
  panelRef: RefObject<HTMLElement | null>,
) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const { current: trigger } = triggerRef;
      const { current: panel } = panelRef;
      const from = document.activeElement;
      if (event.key !== "Tab" || event.defaultPrevented || !trigger || !panel || !from) return;

      const triggerStops = trigger.matches("a[href],button,input,[tabindex]")
        ? [trigger]
        : getTabbable(trigger);
      const lastStop = triggerStops[triggerStops.length - 1] ?? trigger;

      if (panel.contains(from)) {
        const next = nextTabbable(panel, from, event.shiftKey);
        if (next) {
          // From the panel itself, Firefox and Safari continue from the last click.
          if ((from as HTMLElement).tabIndex < 0) {
            event.preventDefault();
            next.focus();
          }
          return;
        }
        // Going back stops at the trigger; going on lets the browser continue from it.
        if (event.shiftKey) event.preventDefault();
        lastStop.focus();
      } else if (from === lastStop && !event.shiftKey) {
        const first = getTabbable(panel)[0];
        if (!first) return;
        event.preventDefault();
        first.focus();
      }
    };
    // Capture: before the focus trap of a dialog around this.
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [open, triggerRef, panelRef]);
};
