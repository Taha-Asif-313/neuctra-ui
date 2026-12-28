"use client";

import { useState } from "react";
import { Drawer } from "@neuctra/ui";
import { Minus, Plus } from "lucide-react";
import { focus, press, useMenu } from "./siteKit";

/** A button and the panel it opens. The panel's look belongs to each site: children(go, close),
 * where `go` is the click handler for #links inside the panel. */
export function Pop({ label, icon, button = "", side = "right", size = "min(92vw, 26rem)", panel = "bg-card text-foreground", children }) {
  const { open, setOpen, go } = useMenu();
  return (
    <>
      <button type="button" aria-label={label} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)} className={`cursor-pointer ${press} ${focus} ${button}`}>{icon}</button>
      <Drawer isOpen={open} onClose={() => setOpen(false)} position={side} size={size} ariaLabel={label} panelClassName={`overflow-y-auto border-0 shadow-none ${panel}`}>{children(go, () => setOpen(false))}</Drawer>
    </>
  );
}

/** A shopping bag: { key: amount }. priceOf(key) gives the price of one. */
export function useBag(priceOf) {
  const [bag, setBag] = useState({});
  const set = (key, amount) => setBag((now) => {
    const next = { ...now, [key]: amount };
    if (amount < 1) delete next[key];
    return next;
  });
  const lines = Object.entries(bag);
  return { lines, set, add: (key) => setBag((now) => ({ ...now, [key]: (now[key] ?? 0) + 1 })), count: lines.reduce((sum, [, amount]) => sum + amount, 0), total: lines.reduce((sum, [key, amount]) => sum + amount * priceOf(key), 0) };
}

/** Minus, amount, plus. */
export function Count({ label, value, onChange, min = 0, max = 12, className = "", button = "rounded-full bg-background" }) {
  const step = "grid size-11 shrink-0 cursor-pointer place-items-center disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <div role="group" aria-label={label} className={`flex items-center gap-2 ${className}`}>
      <button type="button" aria-label="One less" disabled={value <= min} onClick={() => onChange(value - 1)} className={`${step} ${press} ${focus} ${button}`}><Minus size={17} aria-hidden="true" /></button>
      <span aria-live="polite" className="min-w-8 text-center text-lg font-semibold tabular-nums">{value}</span>
      <button type="button" aria-label="One more" disabled={value >= max} onClick={() => onChange(value + 1)} className={`${step} ${press} ${focus} ${button}`}><Plus size={17} aria-hidden="true" /></button>
    </div>
  );
}
