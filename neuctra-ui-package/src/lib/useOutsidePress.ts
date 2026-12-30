"use client";

import { useEffect, useRef, type SyntheticEvent } from "react";

/**
 * Calls `onOutside` for a mouse or touch press outside the component. Put the
 * returned handler on its root as `onMouseDownCapture`: React also sends presses
 * from portaled children (its own panel, a picker inside that) through there.
 */
export const useOutsidePress = (active: boolean, onOutside: () => void) => {
  const inside = useRef<Event | null>(null);
  const latest = useRef(onOutside);
  latest.current = onOutside;

  useEffect(() => {
    if (!active) return;
    const onMouseDown = (event: MouseEvent) => {
      if (inside.current !== event) latest.current();
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [active]);

  return (event: SyntheticEvent) => {
    inside.current = event.nativeEvent;
  };
};
