"use client";

import { useEffect, useRef, type RefObject } from "react";
import { topLayer, useLayer, type Layer } from "./layers";
import { getTabbable, nextTabbable } from "./tabbable";

const traps = new Set<Layer>();

/** Focuses `container` when the focused control was just disabled or removed, so the keyboard isn't left on <body>. */
export const rescueFocus = (container: HTMLElement | null | undefined) => {
  const now = document.activeElement;
  if (!now || now === document.body || now.matches(":disabled")) {
    container?.focus({ preventScroll: true });
  }
};

/*
 * Keeps Tab focus inside `containerRef` while `active`, moves focus into the
 * container on open, and returns it to whatever was focused before on close.
 * With stacked dialogs only the one on top is active. The container needs
 * `tabIndex={-1}` and a box of its own (not `display: contents`), so it can take
 * focus when nothing inside can.
 */
export const useFocusTrap = (
  containerRef: RefObject<HTMLElement | null>,
  active: boolean,
) => {
  const layer = useLayer(active, () => ({ order: 0 }));

  // Read while rendering: by the time effects run, an `autoFocus` field inside
  // the dialog has already taken the focus.
  const opener = useRef<HTMLElement | null>(null);
  const wasActive = useRef(false);
  if (active && !wasActive.current && typeof document !== "undefined") {
    opener.current = document.activeElement as HTMLElement | null;
  }
  wasActive.current = active;

  // Where focus was at cleanup: StrictMode runs this effect twice, and the first
  // cleanup would otherwise lose an `autoFocus`.
  const resume = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const container = containerRef.current;
    if (container?.contains(resume.current)) resume.current?.focus();
    resume.current = null;
    const isInside = (el: Element | null) =>
      Boolean(el && containerRef.current?.contains(el));

    // A menu that opened this dialog hands the focus back to its trigger
    // between render and here.
    const current = document.activeElement as HTMLElement | null;
    if (current && current !== document.body && !isInside(current)) {
      opener.current = current;
    }

    const frame = requestAnimationFrame(() => {
      const node = containerRef.current;
      if (!node || isInside(document.activeElement)) return;
      (getTabbable(node)[0] ?? node).focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || e.defaultPrevented || topLayer(traps) !== layer) return;
      const node = containerRef.current;
      if (!node) return;
      const from = document.activeElement;
      const next =
        from && isInside(from) ? nextTabbable(node, from, e.shiftKey) : undefined;
      // After a click on plain text, Firefox and Safari continue from the text
      // instead of from the dialog, which has the focus: only trust a tab stop.
      if (next && (from as HTMLElement).tabIndex >= 0) return;
      e.preventDefault();
      // Leaving the dialog, or already outside it: wrap around.
      const list = getTabbable(node);
      (next ?? list[e.shiftKey ? list.length - 1 : 0] ?? node).focus();
    };

    traps.add(layer);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelAnimationFrame(frame);
      traps.delete(layer);
      document.removeEventListener("keydown", handleKeyDown);
      // Focus falls to <body> when the focused button disappears or is
      // disabled. Anywhere else, the user has moved on: leave it.
      const now = document.activeElement;
      if (!now || now === document.body || container?.contains(now)) {
        resume.current = now as HTMLElement | null;
        opener.current?.focus?.();
      }
    };
  }, [active, containerRef, layer]);
};
