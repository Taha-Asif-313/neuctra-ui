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

// First real interaction: WebGL effects wait for it so they never compete with page load.
const ENGAGE_EVENTS = ["pointermove", "pointerdown", "touchstart", "wheel", "scroll", "keydown"];
let engaged = false;

function subscribeEngaged(onChange) {
  if (engaged) return () => {};
  const stop = () => ENGAGE_EVENTS.forEach((type) => window.removeEventListener(type, onEngage));
  function onEngage() {
    engaged = true;
    stop();
    onChange();
  }
  ENGAGE_EVENTS.forEach((type) => window.addEventListener(type, onEngage, { passive: true }));
  return stop;
}

/** False until the visitor first moves, touches, scrolls or types. */
export function useEngaged() {
  return useSyncExternalStore(subscribeEngaged, () => engaged, () => false);
}
