"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

// Neuctra token value for effects that need a real colour string (canvas, WebGL).
// Re-reads when the theme toggles the .dark class on <html>.
export function useThemeColor(token = "--primary", fallback = "") {
  const [color, setColor] = useState(fallback);
  useEffect(() => {
    const read = () => {
      const value = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
      if (value) setColor(value);
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, [token]);
  return color;
}

const subscribeClass = (onChange) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
};

// True while <html> carries the .dark class, the switch Neuctra's theme uses.
export function useIsDark() {
  return useSyncExternalStore(
    subscribeClass,
    () => document.documentElement.classList.contains("dark"),
    () => true,
  );
}
