"use client";

import { useSyncExternalStore } from "react";
import { useMotionStill } from "@/components/patterns/MotionPreference";

const subscribe = () => () => {};

// shortcut: hardware hints only (deviceMemory is Chromium-only); switch to a
// frame-rate probe if weak machines still stutter.
function readLowEnd() {
  const nav = navigator;
  return (
    (nav.hardwareConcurrency || 8) < 4 ||
    (nav.deviceMemory || 8) < 4 ||
    nav.connection?.saveData === true
  );
}

/**
 * True when heavy effects (WebGL, canvas loops, pointer trackers) should be
 * replaced by their still versions: motion is paused or reduced, or the
 * device looks low-end.
 */
export function useLiteEffects() {
  const still = useMotionStill();
  const lowEnd = useSyncExternalStore(subscribe, readLowEnd, () => false);
  return still || lowEnd;
}
