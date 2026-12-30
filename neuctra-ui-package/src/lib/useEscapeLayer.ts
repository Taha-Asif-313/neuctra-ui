"use client";

import { useEffect } from "react";
import { topLayer, useLayer, type Layer } from "./layers";

interface EscapeLayer extends Layer {
  onEscape: (() => void) | null;
}

const layers = new Set<EscapeLayer>();

const handleKeyDown = (event: KeyboardEvent) => {
  // Something inside the page already used this Escape (a list, a text field).
  // While composing Japanese, Chinese or Korean, Escape only cancels that text.
  if (event.key !== "Escape" || event.defaultPrevented || event.isComposing) return;
  const onEscape = topLayer(layers)?.onEscape;
  if (!onEscape) return;
  event.preventDefault();
  onEscape();
};

/**
 * Closes one overlay per Escape press: only the one opened last reacts.
 * Pass `null` when that overlay must not close with Escape; it still keeps the
 * overlays below it open.
 */
export const useEscapeLayer = (
  active: boolean,
  onEscape: (() => void) | null,
) => {
  const layer = useLayer<EscapeLayer>(active, () => ({ order: 0, onEscape }));
  layer.onEscape = onEscape;

  useEffect(() => {
    if (!active) return;
    if (!layers.size) document.addEventListener("keydown", handleKeyDown);
    layers.add(layer);
    return () => {
      layers.delete(layer);
      if (!layers.size) document.removeEventListener("keydown", handleKeyDown);
    };
  }, [active, layer]);
};
