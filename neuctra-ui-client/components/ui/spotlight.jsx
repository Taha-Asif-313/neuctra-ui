"use client";

import { useEffect, useRef } from "react";

// React Bits Spotlight Card, as a layer: a soft light that follows the pointer over its
// parent, which needs `relative overflow-hidden`. Neuctra's primary colour unless `color` is set.
export function Spotlight({ color = "var(--primary)" }) {
  const ref = useRef(null);

  useEffect(() => {
    const layer = ref.current;
    const parent = layer.parentElement;
    const move = (event) => {
      const box = parent.getBoundingClientRect();
      layer.style.background = `radial-gradient(14rem circle at ${event.clientX - box.left}px ${event.clientY - box.top}px, color-mix(in oklab, ${color} 22%, transparent), transparent 75%)`;
      layer.style.opacity = "1";
    };
    const leave = () => (layer.style.opacity = "0");
    parent.addEventListener("pointermove", move, { passive: true });
    parent.addEventListener("pointerleave", leave);
    return () => {
      parent.removeEventListener("pointermove", move);
      parent.removeEventListener("pointerleave", leave);
    };
  }, [color]);

  return <span ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300" />;
}
