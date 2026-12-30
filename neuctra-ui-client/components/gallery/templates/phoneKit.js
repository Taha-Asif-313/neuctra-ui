"use client";

import { useEffect, useId, useRef, useState } from "react";
import { MotionConfig, motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { EASE, focusRing, NavButtons, press, useWide } from "./dashboardKit";

// What the mobile app templates share. On a phone the app fills the screen. On anything wider
// every screen gets its own working phone, all reading the same data.
export const money = (cents) => (cents / 100).toLocaleString("en-IE", { style: "currency", currency: "EUR" });
export const photo = (name) => `/gallery/photos/${name}.webp`;
export const tap = `cursor-pointer ${press} ${focusRing}`;

function Phone({ name, screens, start, only, children }) {
  const [{ id, direction }, setOpen] = useState({ id: start, direction: 0 });
  const nav = useId();
  const page = useRef(null);
  const place = (key) => screens.findIndex(([screen]) => screen === key);
  const go = (next) => next !== id && setOpen({ id: next, direction: place(next) > place(id) ? 1 : -1 });
  useEffect(() => {
    // The button that was pressed left with its screen, so keyboard users continue from the new one.
    if (direction && document.activeElement === document.body) page.current.focus({ preventScroll: true });
  }, [id, direction]);
  return (
    <section aria-label={`${name}, ${screens[place(id)][1]}`} className={`relative isolate h-dvh flex-col overflow-hidden bg-background text-foreground md:flex md:h-[46rem] md:w-[22.5rem] md:rounded-[3.25rem] md:border-[10px] md:border-[#15161a] ${only ? "flex" : "hidden"}`}>
      <span aria-hidden="true" className="absolute left-1/2 top-2.5 z-20 hidden h-6 w-24 -translate-x-1/2 rounded-full bg-[#15161a] md:block" />
      <motion.div key={id} ref={page} tabIndex={-1} initial={direction ? { opacity: 0, x: direction * 36 } : false} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.28, ease: EASE }} className="flex min-h-0 flex-1 flex-col outline-none">
        {children({ id, go })}
      </motion.div>
      {/* Side by side, each phone's tab bar needs a name of its own. */}
      {children({ id, go, nav, label: only ? "Main" : `Main, ${screens[place(start)][1]} phone` })}
    </section>
  );
}

/**
 * screens: [id, name][]. `render` gets { id, go } and returns the screen; `tabs` gets { id, go, nav, label }
 * and returns the tab bar, which stays in place while screens change.
 */
export function Phones({ name, screens, render, tabs, className = "" }) {
  // A phone shows only the first one, so it never pays for the other five.
  const wide = useWide("(min-width: 48rem)");
  return (
    <MotionConfig reducedMotion="user">
      <main className={`min-h-dvh md:px-6 md:py-14 ${className}`}>
        <h1 className="sr-only">{name}</h1>
        <div className="md:mx-auto md:flex md:max-w-[76rem] md:flex-wrap md:justify-center md:gap-x-6 md:gap-y-12 lg:gap-x-10">
          {screens.map(([id, label], index) => (
            <div key={id}>
              <Phone name={name} screens={screens} start={id} only={!index}>{(app) => (!index || wide) && (app.nav ? tabs(app) : render(app))}</Phone>
              <p aria-hidden="true" className="mt-4 hidden text-center font-semibold md:block">{label}</p>
            </div>
          ))}
        </div>
      </main>
    </MotionConfig>
  );
}

/** A screen that scrolls, with an optional `foot` that stays at the bottom. */
export function View({ foot, flush = false, className = "", children, ...rest }) {
  return (
    <>
      <div className={`min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain pb-8 ${flush ? "" : "px-5 pt-6 md:pt-14"} ${className}`} {...rest}>{children}</div>
      {foot && <div className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3">{foot}</div>}
    </>
  );
}

export const Back = ({ label = "Back", onClick, className = "bg-muted text-foreground" }) => (
  <button type="button" aria-label={label} onClick={onClick} className={`grid size-11 shrink-0 place-items-center rounded-full ${tap} ${className}`}><ArrowLeft size={20} aria-hidden="true" /></button>
);

// In Studio the app brings its own items: the screens as the user named and ordered them.
export const Tabs = ({ app, items, className, ...rest }) => (
  <NavButtons label={app.label} name={app.nav} items={app.items ?? items} value={app.id} onChange={app.go} className={`shrink-0 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:pb-4 ${className}`} {...rest} />
);

/** Corners that ease into the edge like on a phone. Browsers without corner-shape draw normal round ones. */
export const soft = "rounded-[2rem] [corner-shape:squircle]";

/** A row of choices with one marker that glides to the picked one. items: [id, text][] */
export function Chips({ label, items, value, onChange, className = "", itemClass = "rounded-full px-4", onClass = "text-background", offClass = "bg-muted text-foreground", markClass = "rounded-full bg-foreground" }) {
  const mark = useId();
  return (
    <motion.div layoutScroll role="group" aria-label={label} className={`-mx-5 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] ${className}`}>
      {items.map(([id, text]) => (
        <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)} className={`relative isolate min-h-11 shrink-0 whitespace-nowrap text-sm font-semibold ${tap} ${itemClass} ${id === value ? onClass : offClass}`}>
          {id === value && <motion.span layoutId={mark} aria-hidden="true" transition={{ type: "spring", stiffness: 420, damping: 36 }} className={`absolute inset-0 -z-10 ${markClass}`} />}
          {text}
        </button>
      ))}
    </motion.div>
  );
}

/** A ring that fills up. Say the same number in `children` or next to it: the ring itself is silent. */
export function Ring({ value, max, className = "size-24", stroke = 10, track = "stroke-muted", line = "stroke-primary", children }) {
  const circle = { cx: 50, cy: 50, r: 50 - stroke / 2, fill: "none", strokeWidth: stroke };
  return (
    <div className={`relative grid shrink-0 place-items-center ${className}`}>
      <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90">
        <circle {...circle} className={track} />
        {value > 0 && <motion.circle {...circle} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: Math.min(1, value / max) }} transition={{ duration: 0.7, ease: EASE }} className={line} />}
      </svg>
      <div className="relative text-center">{children}</div>
    </div>
  );
}

/** Bars you can tap. data: [name, value][], and `value` is the place of the picked bar. */
export function Bars({ label, data, value, onChange, format = String, className = "h-44", onClass = "bg-primary", offClass = "bg-muted" }) {
  const top = Math.max(1, ...data.map(([, amount]) => amount));
  return (
    <div role="group" aria-label={label} className={`flex gap-2 ${className}`}>
      {data.map(([name, amount], index) => (
        <button key={name} type="button" aria-pressed={index === value} aria-label={`${name}: ${format(amount)}`} onClick={() => onChange(index)} className={`flex min-w-0 flex-1 flex-col gap-2 rounded-2xl text-xs font-semibold ${tap}`}>
          <span className="flex min-h-0 w-full flex-1 items-end"><motion.span initial={{ height: "4%" }} animate={{ height: `${Math.max(4, (amount / top) * 100)}%` }} transition={{ duration: 0.6, delay: index * 0.03, ease: EASE }} className={`w-full rounded-2xl transition-colors duration-300 ${index === value ? onClass : offClass}`} /></span>
          <span className="w-full text-center">{name}</span>
        </button>
      ))}
    </div>
  );
}
