"use client";

import { useEffect, useState } from "react";
import { Figtree } from "next/font/google";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Button, Checkbox, CommandPalette, Drawer, IconButton, Input, Skeleton, ToggleGroup } from "@neuctra/ui";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, LayoutGrid, Menu, Plus, Rows3, Search, SendHorizontal, SquareKanban, Trash2, X } from "lucide-react";
import { useChat } from "./DashboardMessages";
import { Count, EASE, euro, Face, focusRing, press, Screen, useLoading, useWide } from "./dashboardKit";

const figtree = Figtree({ subsets: ["latin"], display: "swap", preload: false });

// Small type, small icons and many pages. A dashboard describes its pages as data and brings its own frame and first page.
export const box = "rounded-2xl border border-border bg-card p-4";
export const title = "text-sm font-semibold text-foreground";
export const small = "text-xs text-secondary";
export const number = (value) => Math.round(value).toLocaleString("en-US");
const percent = (value) => `${Math.round(value)}%`;
const FORMATS = { money: euro, num: number, bar: percent };

/** Short way to write rows: list(["name", "sub"], ["Ada", "Owner"], ...) */
export const list = (keys, ...rows) => rows.map((row, id) => ({ id, ...Object.fromEntries(keys.map((key, index) => [key, row[index]])) }));
export const person = (index) => `/gallery/photos/person-${index}.webp`;

/** Turns two colour lists into the page theme. Order: primary, lift, background, foreground, secondary, muted, card, border. */
export function Theme({ light, dark }) {
  const vars = ([primary, lift, background, foreground, secondary, muted, card, border]) => `--primary:${primary};--primary-foreground:#fff;--lift:${lift};--background:${background};--foreground:${foreground};--secondary:${secondary};--muted:${muted};--accent:${muted};--accent-foreground:${foreground};--muted-foreground:${secondary};--card:${card};--card-foreground:${foreground};--border:${border};`;
  return <style>{`html:root{${vars(light)}}html.dark:root{${vars(dark)}}@media (prefers-reduced-motion:no-preference){html{scroll-behavior:smooth}}`}</style>;
}

/** Which page is open, and the data of every page, so nothing is lost when you move around. */
export function useDesk(groups) {
  const pages = groups.flatMap(([, items]) => items);
  const [{ id, direction }, setOpen] = useState({ id: pages[0].id, direction: 1 });
  const [data, setData] = useState(() => Object.fromEntries(pages.map((page) => [page.id, page.rows ?? page.values])));
  const [note, setNote] = useState(null);
  const [menu, setMenu] = useState(false);
  const [finding, setFinding] = useState(false);
  const [loading, reload] = useLoading(700);
  const chat = useChat(pages.find((page) => page.threads)?.threads ?? [{ messages: [] }]);
  useEffect(() => {
    if (!note) return undefined;
    const timer = setTimeout(() => setNote(null), 5000);
    return () => clearTimeout(timer);
  }, [note]);
  const go = (next) => {
    setMenu(false);
    if (next === id) return;
    const place = (key) => pages.findIndex((page) => page.id === key);
    setOpen({ id: next, direction: place(next) > place(id) ? 1 : -1 });
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const save = (key, next, text) => {
    const before = data[key];
    setData((all) => ({ ...all, [key]: next }));
    setNote({ text, undo: () => { setData((all) => ({ ...all, [key]: before })); setNote(null); } });
  };
  return { groups, pages, page: pages.find((page) => page.id === id), nav: [id, go, direction], go, data, save, note, menu, setMenu, finding, setFinding, loading, reload, chat };
}

/** Font, motion settings, search box and the short message with "Undo". */
export function Desk({ desk, className, children }) {
  const { note, finding, setFinding, groups, go } = desk;
  return (
    <MotionConfig reducedMotion="user">
      <div style={{ fontFamily: figtree.style.fontFamily }} className={`min-h-dvh overflow-x-clip text-[13px] leading-5 text-foreground ${className}`}>
        {children}
        <div role="status" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 lg:bottom-6">
          <AnimatePresence>{note && <motion.div key={note.text} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} transition={{ duration: 0.25, ease: EASE }} className="pointer-events-auto flex items-center gap-4 rounded-full bg-foreground py-1.5 pl-4 pr-1.5 text-xs font-medium text-background">{note.text}<button type="button" onClick={note.undo} className={`cursor-pointer rounded-full bg-background px-3 py-1.5 font-semibold text-foreground ${focusRing}`}>Undo</button></motion.div>}</AnimatePresence>
        </div>
        <CommandPalette open={finding} onOpenChange={setFinding} hotkey="k" ariaLabel="Find a page" placeholder="Where do you want to go?" emptyMessage="No page by that name." panelClassName="rounded-2xl" groups={groups.map(([heading, items]) => ({ heading, items: items.map(({ id, label, text, icon: Icon }) => ({ id, label, description: text, icon: <Icon size={15} aria-hidden="true" />, onSelect: () => { setFinding(false); go(id); } })) }))} />
      </div>
    </MotionConfig>
  );
}

/** Opens the search box. Ctrl K works too. */
export function Finder({ desk, className = "" }) {
  return <button type="button" onClick={() => desk.setFinding(true)} className={`flex h-8 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-3 text-xs text-secondary transition-colors hover:text-foreground ${focusRing} ${className}`}><Search size={13} aria-hidden="true" /><span className="flex-1 text-left">Find a page</span><kbd className="rounded bg-muted px-1.5 font-sans text-[11px] font-semibold text-foreground max-sm:hidden">Ctrl K</kbd></button>;
}

/** The links of one group, with a marker that glides to the open page. */
export function Links({ desk, items, tight = false, name = "link", look = {}, badges = {} }) {
  const { page, go } = desk;
  const { on = "text-primary-foreground", off = "text-secondary hover:text-foreground", mark = "bg-primary" } = look;
  return (
    <ul className="space-y-0.5">
      {items.map(({ id, label, icon: Icon }) => (
        <li key={id}>
          <button type="button" aria-current={page.id === id ? "page" : undefined} aria-label={label} title={tight ? label : undefined} onClick={() => go(id)} className={`relative isolate flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-xl text-[13px] font-medium transition-colors lg:h-8 ${tight ? "justify-center" : "px-2.5"} ${focusRing} ${page.id === id ? on : off}`}>
            {page.id === id && <motion.span layoutId={name} aria-hidden="true" transition={{ type: "spring", stiffness: 460, damping: 38 }} className={`absolute inset-0 -z-10 rounded-xl ${mark}`} />}
            <Icon size={15} aria-hidden="true" className="shrink-0" />{!tight && <span className="truncate">{label}</span>}
            {!tight && badges[id] > 0 && <span aria-hidden="true" className="ml-auto rounded-full bg-foreground px-1.5 text-[11px] font-semibold leading-4 tabular-nums text-background">{badges[id]}</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Every group of links, one under the other. */
export function AllLinks({ desk, tight = false, skip = [], className = "", ...rest }) {
  return <nav aria-label="Pages" className={`space-y-4 ${className}`}>{desk.groups.filter(([label]) => !skip.includes(label)).map(([label, items], index) => <div key={label}>{tight ? index > 0 && <div aria-hidden="true" className="mx-auto mb-2 h-0.5 w-5 rounded-full bg-border" /> : <p className="mb-1 px-2.5 text-[11px] font-semibold text-secondary">{label}</p>}<Links desk={desk} items={items} tight={tight} {...rest} /></div>)}</nav>;
}

/** Phones: the whole sidebar in a drawer, opened by the menu button. */
export function MenuButton({ desk, className = "" }) {
  return <IconButton variant="outline" size="sm" className={`shrink-0 rounded-full lg:hidden ${className}`} aria-label="Open the menu" onClick={() => desk.setMenu(true)} icon={<Menu size={15} aria-hidden="true" />} />;
}

export function SideDrawer({ desk, children }) {
  return <Drawer isOpen={desk.menu} onClose={() => desk.setMenu(false)} position="left" size="min(18rem, 86vw)" ariaLabel="Menu" panelClassName="rounded-r-3xl bg-card text-foreground lg:hidden"><div className="flex min-h-full flex-col p-3">{children}</div></Drawer>;
}

/** Phones: a bar with the main pages and a sheet with all of them. shape: "tabs", "plus" or "dock". */
export function PhoneBar({ desk, ids, shape = "tabs" }) {
  const { pages, page, go, menu, setMenu, groups } = desk;
  const tabs = ids.map((id) => pages.find((item) => item.id === id));
  const dock = shape === "dock";
  const tab = (id, label, Icon, on, onClick) => (
    <button key={id} type="button" aria-current={on ? "page" : undefined} aria-expanded={id === "more" ? menu : undefined} onClick={onClick} className={`relative isolate flex min-h-11 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] font-medium transition-colors ${press} ${focusRing} ${dock ? (on ? "text-primary-foreground" : "text-background") : on ? "text-(--lift)" : "text-secondary"}`}>
      {on && <motion.span layoutId="phone" aria-hidden="true" transition={{ type: "spring", stiffness: 460, damping: 38 }} className={`absolute inset-0 -z-10 rounded-2xl ${dock ? "bg-primary" : "bg-muted"}`} />}<Icon size={17} aria-hidden="true" /><span className="max-w-16 truncate">{label}</span>
    </button>
  );
  const known = ids.includes(page.id);
  const all = tabs.map(({ id, label, icon }) => tab(id, label, icon, page.id === id, () => go(id)));
  return (
    <>
      <nav aria-label="Main pages" className={`fixed z-40 flex items-center gap-1 lg:hidden ${dock ? "inset-x-4 bottom-[max(0.75rem,env(safe-area-inset-bottom))] mx-auto max-w-sm rounded-3xl bg-foreground p-1.5" : "inset-x-0 bottom-0 bg-card px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5"}`}>
        {shape === "plus" ? <>{all.slice(0, 2)}<button type="button" aria-label="All pages" aria-expanded={menu} onClick={() => setMenu(true)} className={`mx-1.5 -mt-8 grid size-14 shrink-0 cursor-pointer place-items-center rounded-full border-4 border-card bg-primary text-primary-foreground ${press} ${focusRing}`}><LayoutGrid size={20} aria-hidden="true" /></button>{all.slice(2)}</> : <>{all}{tab("more", known ? "More" : page.label, known ? LayoutGrid : page.icon, !known, () => setMenu(true))}</>}
      </nav>
      <Drawer isOpen={menu} onClose={() => setMenu(false)} position="bottom" size="min(82dvh, 40rem)" ariaLabel="All pages" panelClassName="overflow-y-auto rounded-t-3xl bg-card text-foreground lg:hidden">
        <div className="p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between"><h2 className="text-base font-semibold">All pages</h2><IconButton variant="secondary" size="sm" className="rounded-full" aria-label="Close" onClick={() => setMenu(false)} icon={<X size={15} aria-hidden="true" />} /></div>
          {groups.map(([label, items]) => <section key={label} aria-label={label} className="mt-4"><h3 className="text-xs font-semibold text-secondary">{label}</h3><div className="mt-2 grid grid-cols-3 gap-2">{items.map(({ id, label: name, icon: Icon }) => <button key={id} type="button" aria-current={page.id === id ? "page" : undefined} onClick={() => go(id)} className={`flex min-h-18 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl px-1 text-center text-xs font-medium ${press} ${focusRing} ${page.id === id ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}><Icon size={18} aria-hidden="true" />{name}</button>)}</div></section>)}
        </div>
      </Drawer>
    </>
  );
}

// ---------- small building blocks

/** A block that appears when you scroll to it. */
export function Box({ order = 0, className = box, as = "section", ...rest }) {
  const Tag = motion[as];
  return <Tag initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.4, delay: order * 0.05, ease: EASE }} className={className} {...rest} />;
}

export function Head({ children, text, action }) {
  return <div className="mb-3 flex items-start justify-between gap-3"><div><h2 className={title}>{children}</h2>{text && <p className={small}>{text}</p>}</div>{action}</div>;
}

export function More({ onClick, children = "View all" }) {
  return <button type="button" onClick={onClick} className={`group flex min-h-6 shrink-0 cursor-pointer items-center gap-1 rounded-full text-xs font-semibold text-(--lift) ${focusRing}`}>{children}<ArrowRight size={12} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" /></button>;
}

export function Tag({ children, tone = "plain" }) {
  return <span className={`inline-block whitespace-nowrap rounded-full px-2 text-[11px] font-semibold leading-5 ${{ plain: "bg-muted text-foreground", good: "bg-primary text-primary-foreground", bad: "bg-foreground text-background" }[tone]}`}>{children}</span>;
}

export function Meter({ label, value, text, className = "" }) {
  return <div className={className}><p className="flex justify-between gap-3 text-xs"><span className="font-medium text-foreground">{label}</span><span className="tabular-nums text-secondary">{text ?? percent(value)}</span></p><div aria-hidden="true" className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted"><motion.div initial={{ scaleX: 0 }} whileInView={{ scaleX: Math.min(1, value / 100) }} viewport={{ once: true }} transition={{ duration: 0.8, ease: EASE }} className="h-full origin-left rounded-full bg-primary" /></div></div>;
}

/** Icon, name, number and one short line. `solid` fills it with the main colour. */
export function Stat({ order = 0, icon: Icon, label, value, format, hint, line, share, solid = false, onClick }) {
  const inside = (
    <>
      <span className="flex w-full items-center justify-between gap-2 text-xs font-medium"><span className="truncate">{label}</span><span aria-hidden="true" className={`grid size-7 shrink-0 place-items-center rounded-full ${solid ? "bg-white/15" : "bg-muted"}`}><Icon size={14} /></span></span>
      <span className="mt-2 block text-2xl font-semibold tracking-tight"><Count value={value} format={format} /></span>
      {line && <Spark data={line} className={solid ? "stroke-white" : "stroke-primary"} />}
      {share !== undefined && <span aria-hidden="true" className={`mb-1 mt-3 block h-1.5 w-full overflow-hidden rounded-full ${solid ? "bg-white/25" : "bg-muted"}`}><motion.span initial={{ scaleX: 0 }} animate={{ scaleX: share }} transition={{ duration: 0.8, ease: EASE }} className={`block h-full origin-left rounded-full ${solid ? "bg-white" : "bg-primary"}`} /></span>}
      <span className={`mt-auto block w-full truncate pt-1.5 text-xs ${solid ? "" : "text-secondary"}`}>{hint}</span>
    </>
  );
  const look = `flex h-full w-full flex-col justify-start rounded-2xl border p-3.5 text-left ${solid ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground"}`;
  return <Box as="div" order={order} className="min-w-0">{onClick ? <button type="button" onClick={onClick} className={`${look} cursor-pointer transition-colors hover:border-foreground ${press} ${focusRing}`}>{inside}</button> : <div className={look}>{inside}</div>}</Box>;
}

const curve = (points) => points.reduce((path, [x, y], index) => {
  if (!index) return `M${x} ${y}`;
  const [px, py] = points[index - 1];
  return `${path}C${(px + x) / 2} ${py} ${(px + x) / 2} ${y} ${x} ${y}`;
}, "");

export function Spark({ data, className = "stroke-primary" }) {
  const top = Math.max(...data, 1);
  return <motion.svg aria-hidden="true" initial={{ clipPath: "inset(-10% 100% -10% 0%)" }} animate={{ clipPath: "inset(-10% -2% -10% 0%)" }} transition={{ duration: 1, ease: EASE }} viewBox="0 0 100 24" preserveAspectRatio="none" className="mt-1.5 block h-6 w-full overflow-visible"><path d={curve(data.map((value, index) => [(index / (data.length - 1)) * 100, 23 - (value / top) * 21]))} fill="none" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" className={className} /></motion.svg>;
}

/** A line with an optional second one for the time before. Drag along it or use the arrow keys. */
export function Area({ label, data, before, names, format = number, now = "This period", then = "The one before" }) {
  const [at, setAt] = useState(null);
  const last = data.length - 1;
  const top = Math.max(...data, ...(before ?? [0]), 1) * 1.1;
  const points = (list) => list.map((value, index) => [(index / last) * 600, 180 - (value / top) * 180]);
  const move = (next) => setAt(Math.min(last, Math.max(0, next)));
  const follow = (event) => {
    const edge = event.currentTarget.getBoundingClientRect();
    move(Math.round(((event.clientX - edge.left) / edge.width) * last));
  };
  const onKeyDown = (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    move((at ?? last) + step);
  };
  const shown = at ?? last;
  return (
    <div>
      {before && <p className="mb-3 flex gap-4 text-xs text-secondary"><span className="flex items-center gap-1.5"><span aria-hidden="true" className="size-2 rounded-full bg-primary" />{now}</span><span className="flex items-center gap-1.5"><span aria-hidden="true" className="size-2 rounded-full bg-foreground/50" />{then}</span></p>}
      <div className="flex gap-3">
        <div aria-hidden="true" className="flex h-44 shrink-0 flex-col justify-between text-right text-[11px] tabular-nums text-secondary">{[1, 0.5, 0].map((part) => <span key={part} className="-my-2.5">{format((top / 1.1) * part)}</span>)}</div>
        <div role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={last} aria-valuenow={shown} aria-valuetext={`${names[shown]}: ${format(data[shown])}`} onKeyDown={onKeyDown} onPointerDown={follow} onPointerMove={follow} onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)} className={`relative h-44 min-w-0 flex-1 cursor-crosshair touch-pan-y rounded-lg ${focusRing}`}>
          <motion.svg aria-hidden="true" viewBox="0 0 600 180" preserveAspectRatio="none" className="size-full overflow-visible" initial={{ clipPath: "inset(-10% 100% -10% 0%)" }} animate={{ clipPath: "inset(-10% -2% -10% 0%)" }} transition={{ duration: 1, ease: EASE }}>
            {[0, 90, 180].map((y) => <line key={y} x1="0" x2="600" y1={y} y2={y} vectorEffect="non-scaling-stroke" className="stroke-border" />)}
            <motion.path initial={false} animate={{ d: `${curve(points(data))}L600 180L0 180Z` }} transition={{ duration: 0.5, ease: EASE }} className="fill-primary/15" />
            {before && <motion.path initial={false} animate={{ d: curve(points(before)) }} transition={{ duration: 0.5, ease: EASE }} fill="none" strokeWidth="2" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" className="stroke-foreground/50" />}
            <motion.path initial={false} animate={{ d: curve(points(data)) }} transition={{ duration: 0.5, ease: EASE }} fill="none" strokeWidth="2.5" vectorEffect="non-scaling-stroke" className="stroke-primary" />
          </motion.svg>
          {at !== null && <><span aria-hidden="true" style={{ left: `${(at / last) * 100}%` }} className="absolute inset-y-0 w-px bg-foreground" /><span aria-hidden="true" style={{ left: `${(at / last) * 100}%`, top: `${100 - (data[at] / top) * 100}%` }} className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-foreground bg-card" /><p aria-hidden="true" style={at > last / 2 ? { right: `calc(${100 - (at / last) * 100}% + 10px)` } : { left: `calc(${(at / last) * 100}% + 10px)` }} className="pointer-events-none absolute top-1 whitespace-nowrap rounded-xl bg-foreground px-3 py-2 text-xs text-background"><b className="block">{names[at]}</b>{format(data[at])}{before && `, before ${format(before[at])}`}</p></>}
        </div>
      </div>
      <div aria-hidden="true" className="mt-3 flex justify-between pl-9 text-[11px] text-secondary">{names.filter((_, index) => index % Math.ceil(names.length / 7) === 0).map((name) => <span key={name}>{name}</span>)}</div>
    </div>
  );
}

/** Upright bars, one or two per name. */
export function Bars({ data, names, format = number, height = "h-36" }) {
  const top = Math.max(...data.flat(), 1);
  return <ul className="flex gap-2">{names.map((name, index) => <li key={name} className="min-w-0 flex-1 text-center"><div aria-hidden="true" className={`flex items-end justify-center gap-1 ${height}`}>{[data[index]].flat().map((value, part) => <motion.span key={part} initial={{ height: 0 }} whileInView={{ height: `${Math.max(3, (value / top) * 100)}%` }} viewport={{ once: true }} transition={{ duration: 0.6, delay: index * 0.04, ease: EASE }} className={`w-full max-w-6 rounded-lg ${part ? "bg-foreground/50" : "bg-primary"}`} />)}</div><span aria-hidden="true" className="mt-1.5 block truncate text-[11px] text-secondary">{name}</span><span className="sr-only">{name}: {[data[index]].flat().map(format).join(", ")}</span></li>)}</ul>;
}

export function Pick({ label, value, onChange, options }) {
  return <div className="max-w-full overflow-x-auto"><ToggleGroup size="sm" className="w-max" itemClassName="shrink-0 whitespace-nowrap text-foreground!" aria-label={label} value={value} onChange={(next) => next && onChange(next)} options={options.map((option) => (Array.isArray(option) ? { value: option[0], label: option[1] } : { value: option, label: option }))} /></div>;
}

export const Toggle = ({ label, on, onChange }) => <Checkbox appearance="switch" label={label} textClassName="sr-only" labelClassName="min-h-8" iconSize={18} checked={on} onCheckedChange={onChange} switchClassName={on ? "bg-primary" : "bg-muted-foreground"} />;

/** First letters on a soft square, for names without a photo. */
export function Mark({ name, icon: Icon, photo }) {
  if (photo) return <Face src={photo} size="sm" />;
  return <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-xl bg-muted text-[11px] font-bold text-foreground">{Icon ? <Icon size={15} /> : name.split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase()}</span>;
}

// ---------- ready pages

const value = (row, [key, , kind]) => (FORMATS[kind] ? FORMATS[kind](row[key]) : row[key]);

/** A searchable list of things: sort it, filter it, open a row, add one, move it along or remove it.
 * page: { rows: [{ id, name, sub, status, ... }], columns: [key, label, "text" | "money" | "num" | "bar"], stages, bad, add, board } */
function TablePage({ page, desk }) {
  const rows = desk.data[page.id];
  const { columns = [], stages = [], bad = [], add, board, icon } = page;
  const wide = useWide("(min-width: 64rem)");
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState("All");
  const [sort, setSort] = useState(null);
  const [view, setView] = useState(board ? "board" : "list");
  const [open, setOpen] = useState(null);
  const [draft, setDraft] = useState(null);
  const row = rows.find(({ id }) => id === open);
  const shown = rows.filter((item) => (view === "board" || stage === "All" || item.status === stage) && `${item.name} ${item.sub ?? ""}`.toLowerCase().includes(query.trim().toLowerCase()));
  if (sort) shown.sort((a, b) => (a[sort.key] > b[sort.key] ? 1 : a[sort.key] < b[sort.key] ? -1 : 0) * sort.way);
  const tone = (status) => (bad.includes(status) ? "bad" : status === stages.at(-1) ? "good" : "plain");
  const move = (item, status) => desk.save(page.id, rows.map((other) => (other.id === item.id ? { ...other, status } : other)), `${item.name}: ${status.toLowerCase()}`);
  const fields = [["name", "Name", "text"], ...columns];
  const create = (event) => {
    event.preventDefault();
    const made = Object.fromEntries(fields.map(([key, , kind]) => [key, FORMATS[kind] ? Number(draft[key]) || 0 : (draft[key] || "").trim() || "Not set"]));
    desk.save(page.id, [{ ...made, id: `new-${rows.length}-${made.name}`, status: stages[0] }, ...rows], `${made.name} added`);
    setDraft(null);
    setStage("All");
  };
  const header = (key, label, extra = "") => {
    const on = sort?.key === key;
    const Arrow = on && sort.way < 0 ? ArrowDown : ArrowUp;
    return <th key={key} scope="col" aria-sort={on ? (sort.way > 0 ? "ascending" : "descending") : undefined} className={`bg-muted px-3 font-medium first:rounded-l-xl last:rounded-r-xl ${extra}`}><button type="button" onClick={() => setSort({ key, way: on ? -sort.way : 1 })} className={`flex h-8 cursor-pointer items-center gap-1 rounded-md ${focusRing}`}>{label}<Arrow size={11} aria-hidden="true" className={on ? "" : "opacity-0"} /></button></th>;
  };
  const sheet = { position: wide ? "right" : "bottom", size: wide ? "22rem" : "auto", panelClassName: `overflow-y-auto bg-card text-foreground ${wide ? "rounded-l-3xl" : "max-h-[85dvh] rounded-t-3xl"}` };
  return (
    <Box className={view === "board" ? "" : box}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="min-w-40 flex-1 sm:max-w-60"><Input size="sm" type="search" label={`Search ${page.label.toLowerCase()}`} labelClassName="sr-only" placeholder={`Search ${page.label.toLowerCase()}`} prefixIcon={Search} value={query} onChange={(event) => setQuery(event.target.value)} /></div>
        {view === "list" && stages.length > 0 && <Pick label="Show" value={stage} onChange={setStage} options={["All", ...stages]} />}
        <div className="ml-auto flex gap-2">
          {board && <IconButton variant="outline" size="sm" className="rounded-full" aria-label={view === "board" ? "Show as a list" : "Show as a board"} onClick={() => setView(view === "board" ? "list" : "board")} icon={view === "board" ? <Rows3 size={14} aria-hidden="true" /> : <SquareKanban size={14} aria-hidden="true" />} />}
          {add && <Button size="xs" className="min-h-8 rounded-full" iconBefore={<Plus size={13} aria-hidden="true" />} onClick={() => setDraft({})}>{add}</Button>}
        </div>
      </div>
      {view === "board" ? (
        <ol tabIndex={0} aria-label={`${page.label} by stage`} className={`flex snap-x gap-3 overflow-x-auto pb-2 ${focusRing}`}>
          {stages.map((name, index) => {
            const here = shown.filter(({ status }) => status === name);
            return (
              <li key={name} className="w-60 min-w-60 flex-1 snap-start rounded-2xl bg-muted p-2">
                <h2 className="flex justify-between px-1.5 py-1 text-xs font-semibold">{name}<span className="tabular-nums text-secondary">{here.length}</span></h2>
                <ul className="mt-1 min-h-24 space-y-1.5">{here.map((item) => <motion.li key={item.id} layoutId={`${page.id}-${item.id}`} transition={{ type: "spring", stiffness: 360, damping: 34 }} className="rounded-xl border border-border bg-card p-3"><button type="button" onClick={() => setOpen(item.id)} className={`block min-h-6 w-full cursor-pointer rounded-md text-left text-[13px] font-semibold ${focusRing}`}>{item.name}</button><p className={small}>{item.sub}</p><div className="mt-2 flex items-center justify-between"><span className="text-xs font-medium tabular-nums">{columns[0] && value(item, columns[0])}</span><span className="flex">{[[-1, ArrowLeft], [1, ArrowRight]].map(([step, Icon]) => stages[index + step] && <button key={step} type="button" aria-label={`Move ${item.name} to ${stages[index + step]}`} onClick={() => move(item, stages[index + step])} className={`grid size-7 cursor-pointer place-items-center rounded-full transition-colors hover:bg-primary hover:text-primary-foreground ${focusRing}`}><Icon size={13} aria-hidden="true" /></button>)}</span></div></motion.li>)}</ul>
              </li>
            );
          })}
        </ol>
      ) : (
        <>
          <table className="w-full text-left text-[13px]">
            <thead className="text-xs text-secondary"><tr>{header("name", "Name")}{columns.map(([key, label]) => header(key, label, "max-md:hidden"))}{stages.length ? header("status", "Status", "w-28") : columns[0] && header(columns[0][0], columns[0][1], "w-28 md:hidden")}</tr></thead>
            <tbody>
              {shown.map((item) => (
                <motion.tr key={item.id} layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="transition-colors hover:bg-muted [&>td:first-child]:rounded-l-xl [&>td:last-child]:rounded-r-xl">
                  <td className="max-w-0 px-2 py-1 md:w-2/5"><button type="button" aria-label={`Open ${item.name}`} onClick={() => setOpen(item.id)} className={`flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-lg px-1 text-left ${focusRing}`}><Mark name={item.name} icon={page.marks ? undefined : icon} photo={item.photo} /><span className="min-w-0"><span className="block truncate font-medium text-foreground">{item.name}</span><span className="block truncate text-xs text-secondary">{item.sub}</span></span></button></td>
                  {columns.map((column) => <td key={column[0]} className="px-3 tabular-nums text-secondary max-md:hidden">{column[2] === "bar" ? <span className="flex items-center gap-2"><span aria-hidden="true" className="h-1.5 w-16 overflow-hidden rounded-full bg-border"><span className="block h-full rounded-full bg-primary" style={{ width: `${item[column[0]]}%` }} /></span>{value(item, column)}</span> : value(item, column)}</td>)}
                  {stages.length ? <td className="px-3"><Tag tone={tone(item.status)}>{item.status}</Tag></td> : columns[0] && <td className="px-3 font-medium tabular-nums md:hidden">{value(item, columns[0])}</td>}
                </motion.tr>
              ))}
            </tbody>
          </table>
          {!shown.length && <p className="py-10 text-center text-secondary">Nothing here matches that.</p>}
          <p className="mt-3 px-2 text-xs text-secondary">{shown.length} of {rows.length}</p>
        </>
      )}
      <Drawer {...sheet} isOpen={Boolean(row)} onClose={() => setOpen(null)} ariaLabel="Details">
        {row && <div className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"><div className="flex items-start gap-3"><Mark name={row.name} icon={page.marks ? undefined : icon} photo={row.photo} /><div className="min-w-0 flex-1"><h2 className="text-base font-semibold">{row.name}</h2><p className={small}>{row.sub}</p></div><IconButton variant="ghost" size="sm" className="rounded-full" aria-label="Close" onClick={() => setOpen(null)} icon={<X size={15} aria-hidden="true" />} /></div>
          <dl className="mt-5 space-y-3 rounded-2xl bg-muted p-4">{columns.map((column) => <div key={column[0]} className="flex justify-between gap-4 text-[13px]"><dt className="text-secondary">{column[1]}</dt><dd className="text-right font-medium">{value(row, column)}</dd></div>)}</dl>
          {row.more && <p className="mt-4 text-[13px] leading-6 text-secondary">{row.more}</p>}
          {stages.length > 0 && <><h3 className="mb-2 mt-5 text-xs font-semibold">Status</h3><div className="flex flex-wrap gap-1.5">{stages.map((name) => <button key={name} type="button" aria-pressed={row.status === name} onClick={() => row.status !== name && move(row, name)} className={`min-h-8 cursor-pointer rounded-full px-3 text-xs font-semibold transition-colors ${press} ${focusRing} ${row.status === name ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>{name}</button>)}</div></>}
          <Button size="xs" variant="outline" fullWidth className="mt-6 min-h-9 rounded-full" iconBefore={<Trash2 size={13} aria-hidden="true" />} onClick={() => { desk.save(page.id, rows.filter(({ id }) => id !== row.id), `${row.name} removed`); setOpen(null); }}>Remove</Button></div>}
      </Drawer>
      <Drawer {...sheet} isOpen={Boolean(draft)} onClose={() => setDraft(null)} ariaLabel={add ?? "New"}>
        {draft && <form onSubmit={create} className="space-y-3 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"><h2 className="text-base font-semibold">{add}</h2>{fields.map(([key, label, kind]) => <Input key={key} size="sm" label={label} type={FORMATS[kind] ? "number" : "text"} min={0} value={draft[key] ?? ""} onChange={(event) => setDraft({ ...draft, [key]: event.target.value })} />)}<div className="grid grid-cols-2 gap-2 pt-3"><Button size="xs" variant="secondary" className="min-h-9 rounded-full" onClick={() => setDraft(null)}>Cancel</Button><Button size="xs" type="submit" className="min-h-9 rounded-full" disabled={!draft.name?.trim()}>Add</Button></div></form>}
      </Drawer>
    </Box>
  );
}

/** Tiles with an icon, a line of text and, with `switches`, an on/off control. rows: { id, name, text, meta, icon, on } */
function CardsPage({ page, desk }) {
  const rows = desk.data[page.id];
  const [query, setQuery] = useState("");
  const shown = rows.filter(({ name, text }) => `${name} ${text}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <>
      <div className="mb-3 max-w-60"><Input size="sm" type="search" label={`Search ${page.label.toLowerCase()}`} labelClassName="sr-only" placeholder={`Search ${page.label.toLowerCase()}`} prefixIcon={Search} value={query} onChange={(event) => setQuery(event.target.value)} /></div>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{shown.map(({ id, name, text, meta, icon, on }, order) => <Box as="li" key={id} order={order % 6} className={`${box} flex flex-col transition-colors hover:border-foreground`}><div className="flex items-center gap-3"><Mark name={name} icon={icon ?? page.icon} /><h2 className={`flex-1 ${title}`}>{name}</h2>{page.switches && <Toggle label={name} on={on} onChange={() => desk.save(page.id, rows.map((row) => (row.id === id ? { ...row, on: !on } : row)), `${name} ${on ? "off" : "on"}`)} />}</div><p className="mt-3 flex-1 text-[13px] text-secondary">{text}</p><p className="mt-3 text-xs font-medium text-foreground">{page.switches && !on ? "Off" : meta}</p></Box>)}</ul>
      {!shown.length && <p className="py-10 text-center text-secondary">Nothing here matches that.</p>}
    </>
  );
}

/** Numbers, one chart and a list of shares. page: { stats, chart, parts: { title, rows: [name, value] } } */
function ReportPage({ page: { stats, chart, parts } }) {
  const most = Math.max(...parts.rows.map(([, amount]) => amount));
  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="min-w-0 space-y-3"><div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{stats.map((stat, order) => <Stat key={stat.label} order={order} solid={!order} {...stat} />)}</div><Box order={2}><Head text={chart.text}>{chart.title}</Head><Area label={chart.title} {...chart} /></Box></div>
      <Box order={3}><Head>{parts.title}</Head><div className="space-y-3.5">{parts.rows.map(([name, amount]) => <Meter key={name} label={name} value={(amount / most) * 100} text={(parts.format ?? number)(amount)} />)}</div></Box>
    </div>
  );
}

/** Switches and fields in groups. values: { key: value }, sections: [title, [key, label, help, options?]] */
function SettingsPage({ page, desk }) {
  const values = desk.data[page.id];
  const [draft, setDraft] = useState({});
  const set = (key, next, label) => desk.save(page.id, { ...values, [key]: next }, `${label} saved`);
  return (
    <div className="max-w-3xl space-y-3">
      {page.sections.map(([name, rows], order) => <Box key={name} order={order}><Head>{name}</Head><ul className="space-y-1">{rows.map(([key, label, help, options]) => {
        const now = values[key];
        return (
          <li key={key} className="flex min-h-12 flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-xl py-1"><p className="min-w-0 flex-1 basis-48"><span className="block font-medium text-foreground">{label}</span><span className={small}>{help}</span></p>
            {options ? <Pick label={label} value={now} onChange={(next) => set(key, next, label)} options={options} /> : typeof now === "boolean" ? <Toggle label={label} on={now} onChange={() => set(key, !now, label)} /> : <form onSubmit={(event) => { event.preventDefault(); set(key, draft[key], label); setDraft({ ...draft, [key]: undefined }); }} className="flex w-full items-end gap-2 sm:w-72"><div className="flex-1"><Input size="sm" label={label} labelClassName="sr-only" value={draft[key] ?? now} onChange={(event) => setDraft({ ...draft, [key]: event.target.value })} /></div><Button size="xs" type="submit" className="min-h-8 rounded-full" disabled={!draft[key]?.trim() || draft[key] === now}>Save</Button></form>}
          </li>
        );
      })}</ul></Box>)}
    </div>
  );
}

/** What happened, newest first. rows: { id, who, text, when, icon, photo } */
export function Feed({ rows }) {
  return <ol className="space-y-4">{rows.map(({ id, who, text, when, icon, photo }) => <motion.li key={id} layout initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }} className="flex items-start gap-3"><Mark name={who} icon={icon} photo={photo} /><p className="min-w-0 flex-1 text-secondary"><b className="font-semibold text-foreground">{who}</b> {text}</p><span className="shrink-0 text-[11px] text-secondary">{when}</span></motion.li>)}</ol>;
}

function FeedPage({ page, desk }) {
  const [query, setQuery] = useState("");
  const rows = desk.data[page.id].filter(({ who, text }) => `${who} ${text}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <Box className={`${box} max-w-3xl`}><div className="mb-5 max-w-60"><Input size="sm" type="search" label="Search" labelClassName="sr-only" placeholder="Search" prefixIcon={Search} value={query} onChange={(event) => setQuery(event.target.value)} /></div><Feed rows={rows} />{!rows.length && <p className="py-6 text-center text-secondary">Nothing here matches that.</p>}</Box>;
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

/** A week of hours. rows: { id, day: 0-4, from, to, name, text }; press one to mark it done. */
function WeekPage({ page, desk }) {
  const rows = desk.data[page.id];
  const [day, setDay] = useState(page.today ?? "0");
  const first = 8;
  return (
    <Box>
      <div className="mb-3 md:hidden"><Pick label="Day" value={day} onChange={setDay} options={DAYS.map((name, index) => [String(index), name])} /></div>
      <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] md:grid-cols-[2.5rem_repeat(5,minmax(0,1fr))] md:gap-x-2">
        <span className="max-md:hidden" />{DAYS.map((name) => <h2 key={name} className="pb-2 text-center text-xs font-semibold max-md:hidden">{name}</h2>)}
        <ol aria-hidden="true">{Array.from({ length: 10 }, (_, hour) => <li key={hour} className="h-12 text-[11px] tabular-nums text-secondary">{String(first + hour).padStart(2, "0")}:00</li>)}</ol>
        {DAYS.map((name, index) => <ul key={name} aria-label={name} className={`relative rounded-xl bg-muted ${Number(day) === index ? "" : "max-md:hidden"}`}>{rows.filter((row) => row.day === index).map((row, order) => <motion.li key={row.id} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: order * 0.04 }} style={{ top: `${(row.from - first) * 3}rem`, height: `${(row.to - row.from) * 3}rem` }} className="absolute inset-x-0.5 p-0.5"><button type="button" aria-pressed={Boolean(row.done)} onClick={() => desk.save(page.id, rows.map((other) => (other.id === row.id ? { ...other, done: !row.done } : other)), `${row.name}: ${row.done ? "open again" : "done"}`)} className={`flex size-full cursor-pointer flex-col overflow-hidden rounded-lg px-2 py-1 text-left text-xs transition-colors ${focusRing} ${row.done ? "bg-card text-foreground" : "bg-primary text-primary-foreground"}`}><span className="flex items-center gap-1 truncate font-semibold">{row.done && <Check size={11} aria-hidden="true" />}{row.name}</span><span className="truncate text-[11px]">{row.text}</span></button></motion.li>)}</ul>)}
      </div>
    </Box>
  );
}

function ChatPage({ desk: { chat } }) {
  const { threads, open, pick, reading, close, draft, setDraft, send, busy, messages } = chat;
  return (
    <Box className="grid overflow-hidden rounded-2xl border border-border bg-card lg:grid-cols-[15rem_minmax(0,1fr)]">
      <ul className={`space-y-1 bg-muted p-2 ${reading ? "max-lg:hidden" : ""}`}>{threads.map(({ who, photo, wants }, index) => <li key={who}><button type="button" aria-pressed={open === index} onClick={() => pick(index)} className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl p-2 text-left transition-colors ${focusRing} ${open === index ? "bg-card" : "hover:bg-card"}`}><Mark name={who} photo={photo} /><span className="min-w-0"><span className="block truncate font-semibold">{who}</span><span className="block truncate text-xs text-secondary">{wants}</span></span></button></li>)}</ul>
      <section aria-label={`Chat with ${threads[open].who}`} className={`flex h-[calc(100dvh-14rem)] min-h-80 flex-col p-3 ${reading ? "" : "max-lg:hidden"}`}>
        <div className="flex items-center gap-2 px-1 pb-3"><IconButton variant="ghost" size="sm" className="rounded-full lg:hidden" aria-label="Back to all chats" onClick={close} icon={<ArrowLeft size={15} aria-hidden="true" />} /><h2 className={title}>{threads[open].who}</h2></div>
        <div role="log" tabIndex={0} aria-label="Messages" className={`flex-1 space-y-2 overflow-y-auto rounded-xl p-1 ${focusRing}`}>{messages.map(([from, text], index) => <motion.div key={`${open}-${index}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex ${from === "them" ? "" : "justify-end"}`}><p className={`max-w-[80%] rounded-2xl px-3.5 py-2 [overflow-wrap:anywhere] ${from === "them" ? "rounded-bl-md bg-muted" : "rounded-br-md bg-primary text-primary-foreground"}`}><span className="sr-only">{from === "them" ? threads[open].who : "You"}: </span>{text}</p></motion.div>)}{busy && <p className="w-fit rounded-2xl bg-muted px-3.5 py-2 text-secondary">Typing</p>}</div>
        <form onSubmit={send} className="flex items-end gap-2 pt-3"><div className="flex-1"><Input size="sm" label="Your message" labelClassName="sr-only" placeholder="Write a message" value={draft} onChange={(event) => setDraft(event.target.value)} /></div><IconButton type="submit" size="sm" className="shrink-0 rounded-full text-primary-foreground!" aria-label="Send" disabled={!draft.trim()} icon={<SendHorizontal size={14} aria-hidden="true" />} /></form>
      </section>
    </Box>
  );
}

/** What is used, and the plans to choose from. page: { values: { plan }, used: [name, share, text], plans: [name, price, [lines]] } */
function PlanPage({ page, desk }) {
  const now = desk.data[page.id].plan;
  return (
    <div className="space-y-3">
      <Box><Head text="Counted since the first of the month">What you use</Head><div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">{page.used.map(([name, share, text]) => <Meter key={name} label={name} value={share} text={text} />)}</div></Box>
      <ul className="grid gap-3 md:grid-cols-3">{page.plans.map(([name, price, lines], order) => <Box as="li" key={name} order={order + 1} className={`flex flex-col rounded-2xl border p-4 transition-colors duration-300 ${now === name ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}><h2 className="text-sm font-semibold">{name}</h2><p className="mt-1 text-2xl font-semibold tracking-tight">{price ? euro(price) : "Free"}{price > 0 && <span className="text-xs font-normal"> a month</span>}</p><ul className="my-4 flex-1 space-y-1.5">{lines.map((line) => <li key={line} className="flex gap-2"><Check size={14} aria-hidden="true" className="mt-0.5 shrink-0" />{line}</li>)}</ul><Button size="xs" variant="secondary" disabled={now === name} className="min-h-9 rounded-full bg-muted text-foreground! disabled:opacity-100" onClick={() => desk.save(page.id, { plan: name }, `You are on ${name}`)}>{now === name ? "Your plan" : `Choose ${name}`}</Button></Box>)}</ul>
    </div>
  );
}

const PAGES = { table: TablePage, cards: CardsPage, report: ReportPage, settings: SettingsPage, feed: FeedPage, week: WeekPage, chat: ChatPage, plan: PlanPage };

/** Title and text of the open page. */
export function PageTitle({ desk: { page }, children }) {
  return <header className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-xl font-semibold tracking-tight">{page.title ?? page.label}</h1><p className="mt-0.5 text-[13px] text-secondary">{page.text}</p></div>{children}</header>;
}

/** The open page. `views` holds the pages a dashboard draws itself: { [id]: element }. */
export function PageBody({ desk, views }) {
  const { page, loading, nav } = desk;
  const Ready = PAGES[page.type];
  if (loading) return <div role="status" aria-label="Loading" className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[104, 104, 104, 104].map((height, index) => <Skeleton key={index} variant="rectangular" width="100%" height={height} className="rounded-2xl" />)}<div className="col-span-2 lg:col-span-3"><Skeleton variant="rectangular" width="100%" height={270} className="rounded-2xl" /></div><div className="max-lg:hidden"><Skeleton variant="rectangular" width="100%" height={270} className="rounded-2xl" /></div></div>;
  return <Screen id={nav[0]} direction={nav[2]}>{views[page.id] ?? <Ready key={page.id} page={page} desk={desk} />}</Screen>;
}
