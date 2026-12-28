"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Manrope } from "next/font/google";
import { AnimatePresence, MotionConfig, animate, motion, useReducedMotion } from "framer-motion";
import { Avatar, Checkbox, Drawer, IconButton, Skeleton, ToggleGroup } from "@neuctra/ui";
import { RefreshCw, X } from "lucide-react";

const manrope = Manrope({ subsets: ["latin"], display: "swap", preload: false });

// The frame and behaviour the dashboards share. Each one brings its own colours, screens and content.
export const EASE = [0.22, 1, 0.36, 1];
export const panel = "rounded-[1.75rem] bg-card p-5 sm:p-7";
export const heading = "text-lg font-bold tracking-tight text-foreground";
export const euro = (value) => value.toLocaleString("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
export const press = "transition-transform duration-200 active:scale-[0.97] motion-reduce:transform-none";
export const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

/** True for a moment on first load and after reload(). Swap the timer for your own request. */
export function useLoading(ms = 900) {
  const [run, setRun] = useState(0);
  const [done, setDone] = useState(-1);
  useEffect(() => {
    const timer = setTimeout(() => setDone(run), ms);
    return () => clearTimeout(timer);
  }, [run, ms]);
  return [done !== run, () => setRun(run + 1)];
}

/** The open screen, how to change it, and which way it should slide. */
export function useScreens(items) {
  const [{ id, direction }, set] = useState({ id: items[0][0], direction: 1 });
  const place = (key) => items.findIndex(([item]) => item === key);
  const go = (next) => {
    if (next === id) return;
    set({ id: next, direction: place(next) > place(id) ? 1 : -1 });
    window.scrollTo({ top: 0 });
  };
  return [id, go, direction];
}

export function useWide(query) {
  return useSyncExternalStore(
    (listener) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", listener);
      return () => media.removeEventListener("change", listener);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Slides one screen out and the next one in, like a phone app. */
export function Screen({ id, direction, children }) {
  return (
    <AnimatePresence mode="wait" initial={false} custom={direction}>
      <motion.div
        key={id}
        custom={direction}
        variants={{ enter: (way) => ({ opacity: 0, x: way * 36 }), here: { opacity: 1, x: 0 }, leave: (way) => ({ opacity: 0, x: way * -24 }) }}
        initial="enter"
        animate="here"
        exit="leave"
        transition={{ duration: 0.24, ease: EASE }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

/** A block that rises into place. `order` sets its turn. */
export function Rise({ order = 0, className, children, ...rest }) {
  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: order * 0.06, ease: EASE }} className={className} {...rest}>
      {children}
    </motion.div>
  );
}

/** A portrait beside a name that is already written out, so screen readers skip it. */
export const Face = (props) => <span aria-hidden="true" className="shrink-0"><Avatar alt="" {...props} /></span>;

/** An on/off switch without a visible label. `track` and `thumb` recolour it on a coloured surface. */
export function Flip({ label, on, onChange, track = "bg-primary", thumb = "" }) {
  return <Checkbox appearance="switch" label={label} textClassName="sr-only" labelClassName="min-h-11 min-w-11" iconSize={24} checked={on} onCheckedChange={onChange} switchClassName={on ? track : "bg-muted-foreground"} thumbClassName={on ? thumb : ""} />;
}

/** Navigation buttons with one marker that glides to the open item. */
export function NavButtons({ label, name, items, value, onChange, className = "", itemClass = "", onClass = "", offClass = "", markClass = "", iconSize = 20, counts = {} }) {
  return (
    <motion.nav layoutRoot aria-label={label} className={className}>
      {items.map(([id, text, Icon]) => {
        const on = id === value;
        return (
          <button key={id} type="button" aria-current={on ? "page" : undefined} aria-label={text} title={text} onClick={() => onChange(id)} className={`relative isolate flex min-h-11 cursor-pointer items-center transition-colors duration-300 ${focusRing} ${press} ${itemClass} ${on ? onClass : offClass}`}>
            {on && <motion.span layoutId={name} aria-hidden="true" transition={{ type: "spring", stiffness: 420, damping: 36 }} className={`absolute inset-0 -z-10 ${markClass}`} />}
            <Icon size={iconSize} aria-hidden="true" className="shrink-0" />
            <span>{text}</span>
            {counts[id] > 0 && <b aria-hidden="true" className="ml-auto rounded-full bg-foreground px-2 py-0.5 text-xs tabular-nums text-background">{counts[id]}</b>}
          </button>
        );
      })}
    </motion.nav>
  );
}

const whole = (number) => Math.round(number).toLocaleString("en-US");

/** A number that rolls from its last value to the new one. */
export function Count({ value, format = whole }) {
  const ref = useRef(null);
  const shown = useRef(0);
  const write = useRef(format);
  const still = useReducedMotion();
  const [first] = useState(() => format(value));
  useEffect(() => {
    write.current = format;
  });
  useEffect(() => {
    const show = (number) => {
      shown.current = number;
      if (ref.current) ref.current.textContent = write.current(number);
    };
    if (still) return show(value);
    const roll = animate(shown.current, value, { duration: 0.8, ease: EASE, onUpdate: show });
    return () => roll.stop();
  }, [value, still]);
  return <span ref={ref} className="tabular-nums">{first}</span>;
}

const W = 600;
const H = 200;

/** A line you can drag along. Keep the number of points the same and new data morphs into place. */
export function LineChart({ data, names, format = whole, label, className = "h-56" }) {
  const [picked, setPicked] = useState(null);
  const last = data.length - 1;
  const at = picked ?? last;
  const top = Math.max(...data) * 1.15;
  const point = (value, index) => [(index / last) * W, H - (value / top) * H];
  const line = data.map(point).reduce((path, [x, y], index, all) => {
    if (!index) return `M${x} ${y}`;
    const [px, py] = all[index - 1];
    return `${path}C${(px + x) / 2} ${py} ${(px + x) / 2} ${y} ${x} ${y}`;
  }, "");
  const move = (next) => setPicked(Math.min(last, Math.max(0, next)));
  const follow = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    move(Math.round(((event.clientX - box.left) / box.width) * last));
  };
  const onKeyDown = (event) => {
    const next = { ArrowLeft: at - 1, ArrowDown: at - 1, ArrowRight: at + 1, ArrowUp: at + 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    move(next);
  };
  const x = `${(at / last) * 100}%`;
  const y = `${100 - (data[at] / top) * 100}%`;
  return (
    <div>
      <p className="flex flex-wrap items-baseline gap-x-3 text-foreground"><span className="text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">{format(data[at])}</span><span className="text-sm text-secondary">{names[at]}</span></p>
      <div role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={last} aria-valuenow={at} aria-valuetext={`${names[at]}: ${format(data[at])}`} onKeyDown={onKeyDown} onPointerDown={follow} onPointerMove={follow} onPointerLeave={() => setPicked(null)} className={`relative mt-4 cursor-crosshair touch-pan-y rounded-2xl ${focusRing} ${className}`}>
        <motion.svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="size-full overflow-visible" initial={{ clipPath: "inset(-10% 100% 0% 0%)" }} animate={{ clipPath: "inset(-10% -2% 0% 0%)" }} transition={{ duration: 1, ease: EASE }}>
          <motion.path initial={false} animate={{ d: `${line}L${W} ${H}L0 ${H}Z` }} transition={{ duration: 0.6, ease: EASE }} className="fill-primary/15" />
          <motion.path initial={false} animate={{ d: line }} transition={{ duration: 0.6, ease: EASE }} fill="none" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="stroke-primary" />
        </motion.svg>
        <span aria-hidden="true" style={{ left: x, top: y }} className="absolute bottom-0 w-0.5 -translate-x-1/2 bg-foreground transition-[left,top] duration-150 motion-reduce:transition-none" />
        <span aria-hidden="true" style={{ left: x, top: y }} className="absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-foreground bg-card transition-[left,top] duration-150 motion-reduce:transition-none" />
      </div>
      <div aria-hidden="true" className="mt-3 flex justify-between text-xs text-muted-foreground"><span>{names[0]}</span><span>{names[last]}</span></div>
    </div>
  );
}

/** One choice out of a few. options: [value, label] */
export function Choice({ value, onChange, options, ...rest }) {
  return <div className="max-w-full overflow-x-auto"><ToggleGroup size="sm" className="w-max" itemClassName="shrink-0 whitespace-nowrap text-foreground!" value={value} onChange={(next) => next && onChange(next)} options={options.map(([id, label]) => ({ value: id, label }))} {...rest} /></div>;
}

/** The solid card beside the main one: a big number and two small facts. */
export function BigNumber({ order = 1, ink = false, title, value, format, note, facts, children }) {
  return (
    <Rise order={order} className={`flex flex-col justify-between gap-6 rounded-[1.75rem] p-6 sm:p-7 ${ink ? "bg-foreground text-background" : "bg-primary text-primary-foreground"}`}>
      <div><h2 className="text-sm font-semibold">{title}</h2><p className="mt-2 text-6xl font-extrabold tracking-tighter"><Count value={value} format={format} /></p><p aria-live="polite" className="mt-3 text-sm">{note}</p></div>
      {children}
      <dl className="grid grid-cols-2 gap-3">{facts.map(([name, fact]) => <div key={name} className={`rounded-2xl p-4 ${ink ? "bg-current/10" : "bg-black/15"}`}><dt className="text-sm">{name}</dt><dd className="mt-1 text-2xl font-bold tabular-nums">{fact}</dd></div>)}</dl>
    </Rise>
  );
}

/** Details beside the list on a wide screen, and a sheet from the bottom on a phone. */
export function SidePanel({ id, label, onClose, children }) {
  const wide = useWide("(min-width: 80rem)");
  const open = id !== null && id !== undefined;
  const content = open && <div className="p-6"><div className="flex justify-end"><IconButton variant="ghost" className="rounded-full" aria-label="Close" onClick={onClose} icon={<X size={20} aria-hidden="true" />} /></div>{children}</div>;
  if (!wide) return <Drawer isOpen={open} onClose={onClose} position="bottom" size="min(90dvh, 38rem)" ariaLabel={label} panelClassName="overflow-y-auto rounded-t-[2rem] bg-card text-foreground">{content}</Drawer>;
  return (
    <AnimatePresence mode="popLayout">
      {open && <motion.aside key={id} aria-label={label} initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60 }} transition={{ duration: 0.3 }} className="sticky top-6 w-80 shrink-0 rounded-[1.75rem] bg-card">{content}</motion.aside>}
    </AnimatePresence>
  );
}

/** Font and motion settings around a whole dashboard. */
export function Frame({ className, children }) {
  return <MotionConfig reducedMotion="user"><div style={{ fontFamily: manrope.style.fontFamily }} className={className}>{children}</div></MotionConfig>;
}

export function Reload({ loading, onClick, className = "" }) {
  return <IconButton variant="secondary" className={`shrink-0 rounded-full ${className}`} aria-label="Load again" onClick={onClick} icon={<RefreshCw size={18} aria-hidden="true" className={loading ? "animate-spin motion-reduce:animate-none" : ""} />} />;
}

/** Grey blocks while loading, then the open screen. `blocks` are [height, columns out of 6]. */
export function Stage({ loading, nav: [screen, , direction], blocks = [[340, 4], [340, 2], [360, 4], [360, 2]], children }) {
  if (!loading) return <Screen id={screen} direction={direction}>{children}</Screen>;
  return <div role="status" aria-label="Loading" className="grid gap-4 xl:grid-cols-6">{blocks.map(([height, columns], index) => <div key={index} style={{ "--span": `span ${columns}` }} className="xl:[grid-column:var(--span)]"><Skeleton variant="rectangular" width="100%" height={height} className="rounded-[1.75rem]" /></div>)}</div>;
}

/** Coloured sidebar and a rounded sheet; on phones a top bar and tabs. titles: { [screen]: [title, text] } */
export function Shell({ brand, icon: Icon, me, foot, items, titles, nav, children }) {
  const [screen, go] = nav;
  const [loading, reload] = useLoading();
  const [title, text] = titles[screen];
  return (
    <Frame className="min-h-dvh bg-primary lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside aria-label={brand} className="hidden text-primary-foreground lg:block">
          <div className="sticky top-0 flex h-dvh max-h-[60rem] flex-col p-5">
            <p className="flex items-center gap-3 px-3 py-4 text-xl font-extrabold tracking-tight"><Icon size={26} aria-hidden="true" />{brand}</p>
            <NavButtons label="Main" name="side" items={items} value={screen} onChange={go} className="mt-6 space-y-1" itemClass="w-full gap-3 rounded-2xl px-4 py-3 font-semibold" onClass="text-[#11121c]" offClass="hover:bg-black/15" markClass="rounded-2xl bg-white" />
            <div className="mt-auto rounded-3xl bg-black/15 p-5">{foot}</div>
          </div>
        </aside>
        <div className="min-w-0 lg:py-3 lg:pr-3">
          <header className="flex items-center justify-between px-5 pb-5 pt-[max(1.25rem,env(safe-area-inset-top))] text-primary-foreground lg:hidden"><p className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight"><Icon size={24} aria-hidden="true" />{brand}</p><Avatar src={me.photo} alt={me.name} size="sm" /></header>
          <main className="min-h-dvh overflow-x-clip rounded-t-[2rem] bg-background px-4 pb-32 pt-7 sm:px-7 lg:min-h-[calc(100dvh-1.5rem)] lg:rounded-[2rem] lg:p-8">
            <header className="mb-6 flex items-center justify-between gap-4 px-1">
              <div><h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">{title}</h1><p className="mt-1.5 text-secondary">{text}</p></div>
              <div className="flex shrink-0 items-center gap-3"><Reload loading={loading} onClick={reload} /><span className="hidden lg:block"><Avatar src={me.photo} alt={me.name} size="md" /></span></div>
            </header>
            <Stage loading={loading} nav={nav}>{children}</Stage>
          </main>
        </div>
        <NavButtons label="Phone" name="tabs" items={items} value={screen} onChange={go} className="fixed inset-x-0 bottom-0 z-40 grid auto-cols-fr grid-flow-col gap-1 rounded-t-3xl bg-card px-3 pb-[max(0.6rem,env(safe-area-inset-bottom))] pt-2.5 lg:hidden" itemClass="flex-col justify-center gap-1 rounded-2xl py-2 text-xs font-semibold" onClass="text-(--lift)" offClass="text-secondary" markClass="rounded-2xl bg-muted" />
    </Frame>
  );
}

/** A title, a line of text and a bar, for the foot of the sidebar. */
export function FootBar({ title, text, share }) {
  return <><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-sm">{text}</p><div aria-hidden="true" className="mt-4 h-2 overflow-hidden rounded-full bg-white/25"><motion.div initial={{ scaleX: 0 }} animate={{ scaleX: Math.min(1, share) }} transition={{ duration: 0.8 }} className="h-full origin-left rounded-full bg-white" /></div></>;
}
