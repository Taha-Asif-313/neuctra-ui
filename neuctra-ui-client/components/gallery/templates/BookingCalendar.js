"use client";

import { useRef, useState } from "react";
import { Gantari } from "next/font/google";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Button, Input, Slider } from "@neuctra/ui";
import { CalendarDays, Check, Clock3, Link2, Minus, Plus, Trash2, X } from "lucide-react";
import { Theme } from "./compactKit";
import { Count, EASE, Face, Flip, NavButtons, Rise } from "./dashboardKit";
import { Chips, photo, soft, tap } from "./phoneKit";

const font = Gantari({ subsets: ["latin"], display: "swap", preload: false });
const title = "text-balance text-3xl font-bold leading-[1.06] tracking-[-0.04em] md:text-[2.75rem]";
const pale = "bg-[#cfdcff] text-[#0f1b45]";

const TABS = [["week", "Calendar", CalendarDays], ["page", "Booking page", Link2], ["hours", "Hours", Clock3]];
const DAYS = [["Mon", 15], ["Tue", 16], ["Wed", 17], ["Thu", 18], ["Fri", 19]];
const FIRST = 8;
const LAST = 18;
const ROW = 64; // height of one hour in pixels
const KINDS = { call: ["Intro call", 0.5, pale], fit: ["Fitting", 1, "bg-[#2447d8] text-white"], visit: ["Home visit", 1.5, "bg-[#0f1b45] text-white dark:bg-[#33427d]"], own: ["Blocked", 1, "bg-[#e2e5ee] text-[#0f1b45]"] };
// `at` is the hour, so 9.5 is half past nine.
const START = [
  { id: 1, day: 0, at: 9, kind: "call", who: "Hanna Roos", face: "person-3" }, { id: 2, day: 0, at: 11, kind: "fit", who: "Omar Haddad", face: "calm-omar" }, { id: 3, day: 0, at: 14, kind: "visit", who: "Sara Nowak", face: "person-1" },
  { id: 4, day: 1, at: 10, kind: "fit", who: "Peter Lund", face: "calm-peter" }, { id: 5, day: 1, at: 13, kind: "own", who: "Lunch with Mina" }, { id: 6, day: 2, at: 9.5, kind: "visit", who: "Yusuf Aydin", face: "person-2" },
  { id: 7, day: 2, at: 15, kind: "call", who: "Rafael Costa", face: "person-4" }, { id: 8, day: 3, at: 11, kind: "fit", who: "Lena Brandt", face: "person-6" }, { id: 9, day: 3, at: 13.5, kind: "fit", who: "Tom Berger", face: "calm-tom" },
  { id: 10, day: 4, at: 9, kind: "own", who: "Paperwork" }, { id: 11, day: 4, at: 12, kind: "call", who: "Ravi Menon", face: "calm-ravi" },
];
const HOURS = DAYS.map(([, date]) => (date === 19 ? { on: true, from: 9, to: 14 } : { on: true, from: 9, to: 17 }));

const clock = (at) => `${Math.floor(at)}:${at % 1 ? "30" : "00"}`;
const long = (item) => KINDS[item.kind][1];
/** True when nothing else on that day overlaps. */
const free = (list, day, at, length, id) => at >= FIRST && at + length <= LAST && !list.some((item) => item.id !== id && item.day === day && at < item.at + long(item) && item.at < at + length);

export default function BookingCalendar() {
  const [tab, setTab] = useState("week");
  const [list, setList] = useState(START);
  const [hours, setHours] = useState(HOURS);
  const add = (item) => { const id = Math.max(0, ...list.map((entry) => entry.id)) + 1; setList([...list, { ...item, id }]); return id; };
  const Page = PAGES[tab];
  return (
    <MotionConfig reducedMotion="user"><div className={font.className}>
      <Theme light={["#2447d8", "#2447d8", "#ffffff", "#0f1b45", "#515a7a", "#f1f4fd", "#ffffff", "#dce2f3"]} dark={["#4867ee", "#cfdcff", "#090d1c", "#eef1fc", "#aab3d0", "#182038", "#10162a", "#2a3454"]} />
      <div className="flex h-dvh min-h-[36rem] flex-col bg-background text-foreground">
        <header className="flex items-center justify-between gap-3 px-4 pt-4 md:px-7 md:pt-6"><h1 className="text-xl font-bold tracking-tight">Slotwise</h1><NavButtons label="Main" name="switch" items={TABS} value={tab} onChange={setTab} className="flex rounded-full bg-muted p-1" itemClass="gap-2 rounded-full px-3.5 text-sm font-semibold md:px-5 max-md:[&>span:not([aria-hidden])]:sr-only" onClass="text-background" offClass="text-foreground" markClass="rounded-full bg-foreground" iconSize={18} /><span className="flex items-center gap-2.5 font-semibold"><span className="max-md:sr-only">Daan</span><Face src={photo("man-smile")} size="md" /></span></header>
        <main className="min-h-0 flex-1"><motion.div key={tab} initial={tab === TABS[0][0] ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }} className="h-full"><Page list={list} setList={setList} hours={hours} setHours={setHours} add={add} go={setTab} /></motion.div></main>
      </div>
    </div></MotionConfig>
  );
}

function Week({ list, setList, hours, add }) {
  const [day, setDay] = useState(0);
  const [open, setOpen] = useState(null);
  const [note, setNote] = useState("");
  const grid = useRef(null);
  const moved = useRef(false);
  const item = list.find(({ id }) => id === open);
  const booked = list.filter((entry) => entry.kind !== "own").length;
  const move = (entry, nextDay, nextAt) => {
    if (nextDay < 0 || nextDay > 4 || !free(list, nextDay, nextAt, long(entry), entry.id)) return setNote("That time is taken");
    setList(list.map((other) => (other.id === entry.id ? { ...other, day: nextDay, at: nextAt } : other)));
    setDay(nextDay);
    return setNote(`${entry.who} moved to ${DAYS[nextDay][0]} ${clock(nextAt)}`);
  };
  const drop = (entry, offset) => {
    // Phones show one day, so sideways only counts when all five columns are there.
    const column = window.matchMedia("(min-width: 48rem)").matches ? grid.current.offsetWidth / 5 : Infinity;
    const nextDay = entry.day + Math.round(offset.x / column);
    const nextAt = entry.at + Math.round((offset.y / ROW) * 2) / 2;
    if (nextDay !== entry.day || nextAt !== entry.at) move(entry, nextDay, nextAt);
  };
  const block = (place, at) => { if (free(list, place, at, 1)) { setOpen(add({ day: place, at, kind: "own", who: "Busy" })); setNote(`${DAYS[place][0]} ${clock(at)} blocked`); } else setNote("That time is taken"); };
  return (
    <div className="relative flex h-full flex-col">
      <div className="flex flex-wrap items-end justify-between gap-2 px-4 pb-4 pt-6 md:px-7"><h2 className={title}>15 to 19 June</h2><p role="status" className="text-secondary">{note || `${booked} bookings this week`}</p></div>
      <Chips label="Day" items={DAYS.map(([name, date], index) => [index, `${name} ${date}`])} value={day} onChange={setDay} className="mx-0! shrink-0 px-4! pb-3! md:hidden" onClass="text-primary-foreground" markClass="rounded-full bg-primary" />
      <div className="hidden shrink-0 grid-cols-5 border-b border-border pl-18 pr-4 md:grid md:pr-7">{DAYS.map(([name, date], index) => <p key={name} className="pb-3 pl-2"><span className="text-secondary">{name}</span> <b className={`ml-1 inline-grid size-9 place-items-center rounded-full text-lg font-bold ${index ? "" : "bg-primary text-primary-foreground"}`}>{date}</b></p>)}</div>
      <div tabIndex={0} role="region" aria-label="Week" className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden pb-10 pr-4 pt-3 -outline-offset-2 md:pr-7">
        <div className="relative ml-14 md:ml-18" style={{ height: (LAST - FIRST) * ROW }}>
          {Array.from({ length: LAST - FIRST }, (_, index) => <div key={index} aria-hidden="true" style={{ top: index * ROW }} className="absolute inset-x-0 border-t border-border"><span className="absolute -left-12 -top-2.5 text-sm tabular-nums text-secondary">{FIRST + index}:00</span></div>)}
          <div ref={grid} className="absolute inset-0 grid md:grid-cols-5">{DAYS.map(([name], place) => (
            <section key={name} aria-label={name} className={`relative border-border md:block md:border-l ${place === day ? "" : "hidden"}`}>
              {Array.from({ length: LAST - FIRST }, (_, index) => { const at = FIRST + index; const shut = !hours[place].on || at < hours[place].from || at >= hours[place].to; return <button key={at} type="button" tabIndex={-1} aria-label={`Block ${name} ${clock(at)}`} onClick={() => block(place, at)} style={{ top: index * ROW, height: ROW }} className={`absolute inset-x-0 cursor-pointer transition-colors duration-300 hover:bg-[#cfdcff]/40 ${shut ? "bg-[repeating-linear-gradient(135deg,var(--border)_0_1px,transparent_1px_8px)]" : ""}`} />; })}
              <AnimatePresence>{list.filter((entry) => entry.day === place).map((entry) => { const [kind, length, tone] = KINDS[entry.kind]; return (
                <motion.button key={`${entry.id}-${entry.day}-${entry.at}`} type="button" aria-label={`${entry.who}, ${kind}, ${name} ${clock(entry.at)}`} aria-pressed={open === entry.id} drag dragSnapToOrigin dragElastic={0} dragMomentum={false} onDragStart={() => { moved.current = true; }} onDragEnd={(_, info) => { drop(entry, info.offset); setTimeout(() => { moved.current = false; }, 0); }} onClick={() => !moved.current && setOpen(open === entry.id ? null : entry.id)} initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} whileDrag={{ scale: 1.04, zIndex: 20 }} transition={{ duration: 0.3, ease: EASE }} style={{ top: (entry.at - FIRST) * ROW + 2, height: length * ROW - 4 }}
                  className={`absolute inset-x-1 flex cursor-grab touch-pan-y gap-2 overflow-hidden px-3 text-left text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground active:cursor-grabbing ${length < 1 ? "items-center rounded-[0.75rem]" : "items-start rounded-[1.25rem] py-2.5 [corner-shape:squircle]"} ${open === entry.id ? "outline-2 outline-offset-2 outline-foreground" : ""} ${tone}`}><span className="min-w-0"><b className="block truncate font-semibold leading-tight">{entry.who}</b>{length >= 1 && <span className="block truncate">{kind}, {clock(entry.at)}</span>}</span></motion.button>); })}</AnimatePresence>
            </section>))}</div>
        </div>
      </div>
      <AnimatePresence>{item && (
        <motion.aside key="details" aria-label="Booking" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }} transition={{ type: "spring", stiffness: 320, damping: 32 }} className={`absolute inset-x-3 bottom-3 z-30 border border-border bg-card p-5 md:inset-x-auto md:bottom-6 md:right-6 md:w-88 ${soft}`}>
          <div className="flex items-center gap-3">{item.face && <Face src={photo(item.face)} size="lg" />}<div className="min-w-0 flex-1"><h3 className="truncate text-xl font-bold tracking-tight">{item.who}</h3><p className="text-secondary">{KINDS[item.kind][0]}, {DAYS[item.day][0]} {clock(item.at)}</p></div><button type="button" aria-label="Close" onClick={() => setOpen(null)} className={`grid size-11 place-items-center self-start rounded-full ${tap}`}><X size={19} aria-hidden="true" /></button></div>
          <div className="mt-4 grid grid-cols-2 gap-2">{[["Earlier", 0, -0.5, Minus], ["Later", 0, 0.5, Plus]].map(([name, , step, Icon]) => <button key={name} type="button" onClick={() => move(item, item.day, item.at + step)} className={`flex min-h-12 items-center justify-center gap-2 rounded-full bg-muted font-semibold ${tap}`}><Icon size={17} aria-hidden="true" />{name}</button>)}{[["Day before", -1], ["Day after", 1]].map(([name, step]) => <button key={name} type="button" disabled={item.day + step < 0 || item.day + step > 4} onClick={() => move(item, item.day + step, item.at)} className={`min-h-12 rounded-full bg-muted font-semibold disabled:opacity-40 ${tap}`}>{name}</button>)}</div>
          <button type="button" onClick={() => { setList(list.filter(({ id }) => id !== open)); setOpen(null); setNote(`${item.who} removed`); }} className={`mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-full font-semibold ${tap}`}><Trash2 size={17} aria-hidden="true" />Remove</button>
        </motion.aside>)}</AnimatePresence>
    </div>
  );
}

function BookingPage({ list, hours, add, go }) {
  const [kind, setKind] = useState("fit");
  const [day, setDay] = useState(1);
  const [at, setAt] = useState(null);
  const [name, setName] = useState("");
  const [done, setDone] = useState(null);
  const [label, length] = KINDS[kind];
  const { on, from, to } = hours[day];
  const times = on ? Array.from({ length: (to - from) * 2 }, (_, index) => from + index / 2).filter((time) => time + length <= to && free(list, day, time, length)) : [];
  const pick = (set) => (value) => { set(value); setAt(null); };
  const book = (event) => { event.preventDefault(); if (at === null || !name.trim()) return; add({ day, at, kind, who: name.trim() }); setDone({ day, at, name: name.trim() }); setAt(null); setName(""); };
  return (
    <div className="h-full overflow-y-auto px-4 pb-14 pt-6 md:px-7">
      <div className={`mx-auto grid max-w-6xl grid-cols-1 overflow-hidden rounded-[2.5rem] [corner-shape:squircle] md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] ${pale}`}>
        <div className="flex flex-col p-6 md:p-9"><img src={photo("living")} alt="A bright room with white chairs and a tall lamp" className={`h-44 w-full object-cover md:h-64 ${soft}`} /><h2 className="mt-6 text-3xl font-bold leading-tight tracking-[-0.04em]">Book a time with Daan</h2><p className="mt-2">Curtains, blinds and shades, measured and made.</p><p className="mt-auto pt-6 text-sm">This is what your customers see. A booking made here lands in your calendar.</p></div>
        <div className="bg-background p-6 text-foreground md:m-3 md:rounded-[2rem] md:p-9 md:[corner-shape:squircle]">{done ? (
          <div className="flex h-full min-h-80 flex-col items-center justify-center text-center"><motion.span aria-hidden="true" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 16 }} className="grid size-18 place-items-center rounded-full bg-primary text-primary-foreground"><Check size={34} /></motion.span><h3 role="alert" className="mt-5 text-3xl font-bold tracking-tight">See you {DAYS[done.day][0]} at {clock(done.at)}, {done.name}</h3><div className="mt-6 flex flex-wrap justify-center gap-2"><Button size="lg" className="rounded-full!" onClick={() => go("week")}>See it in the calendar</Button><Button size="lg" variant="outline" className="rounded-full!" onClick={() => setDone(null)}>Book another</Button></div></div>
        ) : (
          <form onSubmit={book}>
            <h3 className="font-semibold">What for?</h3><Chips label="What for" items={["call", "fit", "visit"].map((id) => [id, `${KINDS[id][0]}, ${KINDS[id][1] * 60} min`])} value={kind} onChange={pick(setKind)} className="mx-0! mt-2 px-0!" onClass="text-primary-foreground" markClass="rounded-full bg-primary" />
            <h3 className="mt-6 font-semibold">Which day?</h3><div role="group" aria-label="Which day" className="mt-2 grid grid-cols-5 gap-2">{DAYS.map(([text, date], index) => <button key={text} type="button" aria-pressed={day === index} disabled={!hours[index].on} onClick={() => pick(setDay)(index)} className={`rounded-[1.25rem] py-3 text-center transition-colors duration-300 disabled:opacity-40 [corner-shape:squircle] ${tap} ${day === index ? "bg-primary text-primary-foreground" : "bg-muted"}`}><span className="block text-sm">{text}</span><b className="text-xl font-bold">{date}</b></button>)}</div>
            <h3 className="mt-6 font-semibold">What time?</h3><div role="group" aria-label="What time" className="mt-2 grid min-h-32 grid-cols-3 content-start gap-2 sm:grid-cols-4">{times.map((time) => <button key={time} type="button" aria-pressed={at === time} onClick={() => setAt(time)} className={`min-h-11 rounded-full border-2 font-semibold tabular-nums transition-colors duration-300 ${tap} ${at === time ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>{clock(time)}</button>)}{!times.length && <p className="col-span-full text-secondary">Nothing free on this day. Try another.</p>}</div>
            <Input label="Your name" name="name" value={name} maxLength={40} onChange={(event) => setName(event.target.value)} size="lg" wrapperClassName="mt-5" />
            <Button type="submit" size="lg" fullWidth className="mt-4 rounded-full!" disabled={at === null || !name.trim()}>{at === null ? "Pick a time" : `Book ${label.toLowerCase()}, ${DAYS[day][0]} ${clock(at)}`}</Button>
          </form>)}</div>
      </div>
    </div>
  );
}

function Hours({ hours, setHours }) {
  const total = hours.reduce((sum, day) => sum + (day.on ? day.to - day.from : 0), 0);
  const set = (index, change) => setHours(hours.map((day, place) => (place === index ? { ...day, ...change } : day)));
  return (
    <div className="h-full overflow-y-auto px-4 pb-14 pt-8 md:px-7"><div className="mx-auto max-w-5xl">
      <h2 className={title}>Open <Count value={total} /> hours a week</h2>
      <ul className="mt-7 grid gap-3 md:grid-cols-2">{DAYS.map(([name], index) => { const { on, from, to } = hours[index]; return <li key={name}><Rise order={index} className={`p-5 transition-colors duration-500 md:p-6 ${soft} ${on ? "bg-muted" : "border border-border"}`}>
        <div className="flex items-center justify-between"><h3 className="text-xl font-bold tracking-tight">{name}</h3><span aria-live="polite" className="flex items-center gap-2 text-sm font-semibold tabular-nums">{on ? `${clock(from)} to ${clock(to)}` : "Closed"}<Flip label={`Open on ${name}`} on={on} onChange={(next) => set(index, { on: next })} /></span></div>
        <div aria-hidden="true" className="relative mt-3 h-6 overflow-hidden rounded-full bg-border"><motion.span initial={false} animate={{ left: `${((from - FIRST) / (LAST - FIRST)) * 100}%`, right: `${((LAST - to) / (LAST - FIRST)) * 100}%`, opacity: on ? 1 : 0 }} transition={{ duration: 0.35, ease: EASE }} className="absolute inset-y-0 rounded-full bg-primary" /></div>
        <div className="mt-4 grid grid-cols-2 gap-5"><Slider label="Opens" min={FIRST} max={12} step={0.5} value={from} disabled={!on} onChange={(value) => set(index, { from: value })} showValue formatValue={clock} /><Slider label="Closes" min={13} max={LAST} step={0.5} value={to} disabled={!on} onChange={(value) => set(index, { to: value })} showValue formatValue={clock} /></div>
      </Rise></li>; })}<li className={`flex flex-col justify-center p-6 ${pale} ${soft}`}><p className="text-lg font-semibold">Customers can only book inside these hours. Bookings you already have stay where they are.</p></li></ul>
    </div></div>
  );
}

const PAGES = { week: Week, page: BookingPage, hours: Hours };
