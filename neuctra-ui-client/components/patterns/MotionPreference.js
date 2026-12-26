"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { MotionConfig } from "framer-motion";
import { Pause, Play } from "lucide-react";

const STORAGE_KEY = "neuctra-motion";

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

// In memory first, so the toggle still works when storage is blocked.
// undefined: not read yet. null: the visitor has not chosen, so the page's default applies.
let storedPaused;
const pauseListeners = new Set();

function readPaused() {
  if (storedPaused === undefined) {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      storedPaused = saved && saved === "paused";
    } catch {
      storedPaused = null;
    }
  }
  return storedPaused;
}

function subscribePaused(listener) {
  pauseListeners.add(listener);
  return () => pauseListeners.delete(listener);
}

function setPaused(paused) {
  storedPaused = paused;
  try {
    localStorage.setItem(STORAGE_KEY, storedPaused ? "paused" : "running");
  } catch {
    // The preference still applies for this visit.
  }
  pauseListeners.forEach((listener) => listener());
}

function subscribeReduced(listener) {
  const query = window.matchMedia(REDUCED_QUERY);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

const readReduced = () => window.matchMedia(REDUCED_QUERY).matches;
const onServer = () => false;
const noChoice = () => null;

const MotionPreferenceContext = createContext({
  paused: false,
  reduced: false,
  toggle: () => {},
});

/** `app` is for screens with their own pause control in the top bar. They hold still until the user presses play, unless `startPaused` is false. */
export function MotionPreferenceProvider({ children, app = false, startPaused = app }) {
  const paused = useSyncExternalStore(subscribePaused, readPaused, noChoice) ?? startPaused;
  const reduced = useSyncExternalStore(subscribeReduced, readReduced, onServer);

  // CSS loops are paused from one attribute, so they never re-render React.
  useEffect(() => {
    const root = document.documentElement;
    // "still" stops only decoration: an app needs its spinners and drawers to keep moving.
    root.dataset.motion = !paused ? "running" : app ? "still" : "paused";
    return () => {
      delete root.dataset.motion;
    };
  }, [paused, app]);

  const value = useMemo(
    () => ({ paused, reduced, toggle: () => setPaused(!paused) }),
    [paused, reduced],
  );

  return (
    <MotionPreferenceContext.Provider value={value}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
      {!app && !reduced && (
        <button
          type="button"
          onClick={value.toggle}
          aria-pressed={paused}
          aria-label={paused ? "Play animations" : "Pause animations"}
          title={paused ? "Play animations" : "Pause animations"}
          className="fixed bottom-4 left-4 z-40 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-secondary backdrop-blur transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {paused ? <Play size={14} /> : <Pause size={14} />}
        </button>
      )}
    </MotionPreferenceContext.Provider>
  );
}

export const useMotionPreference = () => useContext(MotionPreferenceContext);

/** True when looping motion should hold still. */
export function useMotionStill() {
  const { paused, reduced } = useContext(MotionPreferenceContext);
  return paused || reduced;
}
