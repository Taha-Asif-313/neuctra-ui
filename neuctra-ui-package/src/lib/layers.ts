"use client";

import { useRef } from "react";

let opened = 0;

export interface Layer {
  order: number;
}

/**
 * Numbers an overlay when it opens, so stacked overlays know which is on top.
 * Done while rendering, because parents render before their children but run
 * their effects after them.
 */
export const useLayer = <T extends Layer>(active: boolean, create: () => T): T => {
  const ref = useRef<T | null>(null);
  const layer = (ref.current ??= create());
  if (!active) layer.order = 0;
  else if (!layer.order) layer.order = ++opened;
  return layer;
};

export const topLayer = <T extends Layer>(layers: Set<T>): T | undefined => {
  let top: T | undefined;
  layers.forEach((layer) => {
    if (!top || layer.order > top.order) top = layer;
  });
  return top;
};
