"use client";

import { useEffect, useRef, type RefObject } from "react";

/** Calls `onReset` after the form around `ref` was reset (a reset button, `form.reset()`, a React form action). */
export const useFormReset = (
  ref: RefObject<Element | null>,
  onReset: () => void,
) => {
  const latest = useRef(onReset);
  latest.current = onReset;

  useEffect(() => {
    const handleReset = (event: Event) => {
      const form = event.target as HTMLFormElement;
      if (!ref.current || !form.contains(ref.current)) return;
      // The browser writes the native values after this event, so wait for that.
      setTimeout(() => {
        if (!event.defaultPrevented) latest.current();
      });
    };
    document.addEventListener("reset", handleReset);
    return () => document.removeEventListener("reset", handleReset);
  }, [ref]);
};
