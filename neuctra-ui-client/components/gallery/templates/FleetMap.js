"use client";

import { useEffect, useState } from "react";
import { Overpass } from "next/font/google";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Button, Input } from "@neuctra/ui";
import { Check, IdCard, Map as MapIcon, Package, Pause, Phone, Play, RotateCcw, Search } from "lucide-react";
import { Theme } from "./compactKit";
import { Count, EASE, Flip, NavButtons, Rise } from "./dashboardKit";
import { Bars, Chips, photo, Ring, soft, tap } from "./phoneKit";

const font = Overpass({ subsets: ["latin"], display: "swap", preload: false });
const title = "text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.045em] md:text-5xl";
const amber = "bg-[#ffb938] text-[#1f1a10]";

const TABS = [["map", "Map", MapIcon], ["stops", "Stops", Package], ["drivers", "Drivers", IdCard]];
// The city is 1000 x 700. Vans follow the streets: first along, then up or down.
const DEPOT = [500, 350];
const ACROSS = [-470, -380, -290, -200, -110, -20, 70, 160, 250, 350, 450, 550, 640, 730, 820, 910, 1000, 1090];
const DOWN = [-360, -250, -140, -30, 80, 190, 300, 400, 500, 610, 720, 830, 930, 1040, 1150, 1260, 1370];
const STOPS = [
  { id: 1, name: "Soup Room", street: "19 Mill Street", at: [610, 160], van: "a", box: 4 }, { id: 2, name: "Kade Hotels", street: "3 Harbour Quay", at: [830, 70], van: "a", box: 9 }, { id: 3, name: "Roos Interiors", street: "48 Canal Row", at: [930, 250], van: "a", box: 2 },
  { id: 4, name: "Lund & Co", street: "7 Station Road", at: [300, 250], van: "b", box: 6 }, { id: 5, name: "Haddad Catering", street: "22 Market Lane", at: [190, 70], van: "b", box: 12 }, { id: 6, name: "Little Oak School", street: "1 Park Way", at: [80, 250], van: "b", box: 5 },
  { id: 7, name: "North Clinic", street: "60 Bridge Street", at: [400, 550], van: "c", box: 3 }, { id: 8, name: "Studio Brandt", street: "14 Glass Yard", at: [190, 550], van: "c", box: 7 },
  { id: 9, name: "Book Corner", street: "9 Elm Street", at: [720, 550], van: null, box: 4 }, { id: 10, name: "Bike Works", street: "31 Dock Road", at: [930, 640], van: null, box: 8 },
];
const VANS = [{ id: "a", name: "Mina", face: "person-6", gone: 330, on: true, week: [["Mon", 31], ["Tue", 28], ["Wed", 34], ["Thu", 36], ["Fri", 41]] }, { id: "b", name: "Tom", face: "calm-tom", gone: 180, on: true, week: [["Mon", 26], ["Tue", 30], ["Wed", 25], ["Thu", 33], ["Fri", 37]] }, { id: "c", name: "Omar", face: "calm-omar", gone: 60, on: true, week: [["Mon", 22], ["Tue", 27], ["Wed", 31], ["Thu", 29], ["Fri", 35]] }];
const STEP = 6;
const PER_MINUTE = 18;
const LOAD = 30;
const apart = ([x1, y1], [x2, y2]) => Math.abs(x1 - x2) + Math.abs(y1 - y2);

/** The corners a van passes, and how far along each stop is. */
function route(stops) {
  const points = [DEPOT];
  let far = 0;
  const marks = stops.map((stop) => { const from = points.at(-1); if (from[0] !== stop.at[0] && from[1] !== stop.at[1]) points.push([stop.at[0], from[1]]); points.push(stop.at); far += apart(from, stop.at); return { ...stop, far }; });
  return { points, marks, far };
}
function place(points, gone) {
  let left = gone;
  for (let index = 1; index < points.length; index += 1) {
    const [from, to] = [points[index - 1], points[index]];
    const long = apart(from, to);
    if (left <= long) { const share = long ? left / long : 0; return [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share]; }
    left -= long;
  }
  return points.at(-1);
}

export default function FleetMap() {
  const [tab, setTab] = useState("map");
  const [stops, setStops] = useState(STOPS);
  const [vans, setVans] = useState(VANS);
  const [open, setOpen] = useState("a");
  const [live, setLive] = useState(true);
  const trips = vans.map((van) => { const trip = route(stops.filter((stop) => stop.van === van.id)); const gone = Math.min(van.gone, trip.far); return { ...van, ...trip, gone, spot: place(trip.points, gone), marks: trip.marks.map((mark) => ({ ...mark, done: mark.far <= gone, minutes: Math.max(1, Math.ceil((mark.far - gone) / PER_MINUTE)) })) }; });
  const over = trips.every((trip) => !trip.on || trip.gone >= trip.far);
  useEffect(() => {
    if (!live || over) return undefined;
    const timer = setInterval(() => setVans((all) => all.map((van) => { const { far } = route(stops.filter((stop) => stop.van === van.id)); return van.on ? { ...van, gone: Math.min(far, van.gone + STEP) } : van; })), 1000);
    return () => clearInterval(timer);
  }, [live, over, stops]);
  // A new stop goes to the end of the van's day, so nobody has to turn around.
  const give = (id, van) => { const stop = stops.find((item) => item.id === id); setStops([...stops.filter((item) => item.id !== id), { ...stop, van }]); };
  const app = { trips, stops, open, setOpen, live, setLive, over, give, go: setTab, again: () => { setVans(VANS); setStops(STOPS); }, turn: (id, on) => setVans(vans.map((van) => (van.id === id ? { ...van, on } : van))) };
  const Page = PAGES[tab];
  return (
    <MotionConfig reducedMotion="user"><div className={font.className}>
      <Theme light={["#23262b", "#1f1a10", "#ffffff", "#1b1d21", "#575c65", "#f0f1f3", "#ffffff", "#d9dce1"]} dark={["#4a4f59", "#ffb938", "#121316", "#f3f4f6", "#aeb3bd", "#25282d", "#1a1c20", "#3d4149"]} />
      <div className="flex h-dvh min-h-[36rem] flex-col bg-background text-foreground md:flex-row-reverse">
        <main className="min-h-0 min-w-0 flex-1"><motion.div key={tab} initial={tab === TABS[0][0] ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="h-full"><Page {...app} /></motion.div></main>
        <header className={`flex shrink-0 items-center gap-3 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 md:w-24 md:flex-col md:gap-8 md:px-2 md:py-6 ${amber}`}><h1 className="font-extrabold tracking-tight max-md:sr-only">Vanguide</h1><NavButtons label="Main" name="road" items={TABS} value={tab} onChange={setTab} counts={{ stops: stops.filter(({ van }) => !van).length }} className="grid flex-1 grid-cols-3 gap-1 md:flex-none md:grid-cols-1 md:gap-3" itemClass="flex-col justify-center gap-1 rounded-[1.4rem] py-2 text-xs font-bold focus-visible:outline-[#1f1a10]! md:min-h-20 md:w-20 [&>b]:absolute [&>b]:right-1.5 [&>b]:top-1 [&>b]:bg-[#1f1a10]! [&>b]:text-white!" onClass="text-white" offClass="" markClass="rounded-[1.4rem] bg-[#1f1a10] [corner-shape:squircle]" iconSize={24} /></header>
      </div>
    </div></MotionConfig>
  );
}

function City({ trips, stops, open, setOpen }) {
  const trip = trips.find(({ id }) => id === open);
  // The map moves to the route of the chosen van. Streets run on past the edge, so any screen shape is filled.
  const [xs, ys] = [0, 1].map((side) => trip.points.map((point) => point[side]));
  const [left, top] = [Math.min(...xs) - 90, Math.min(...ys) - 90];
  const view = `${left} ${top} ${Math.max(...xs) + 90 - left} ${Math.max(...ys) + 110 - top}`;
  return (
    <motion.svg role="img" aria-label="Map of the city with the vans on their routes" initial={false} animate={{ viewBox: view }} transition={{ duration: 0.7, ease: EASE }} className="absolute inset-0 size-full overflow-visible bg-[#e3e6ea] dark:bg-[#24272c]">
      <path d="M-900 430H-20C120 395 250 470 400 452S640 370 760 440 940 500 1020 470H1900V515H1020C940 545 850 500 750 485S560 455 400 497 120 440 -20 475H-900Z" className="fill-[#b9d9ea] dark:fill-[#173647]" />
      <rect x="92" y="172" width="86" height="66" rx="20" className="fill-[#c4dfbd] dark:fill-[#25402a]" /><rect x="622" y="262" width="196" height="76" rx="26" className="fill-[#c4dfbd] dark:fill-[#25402a]" /><rect x="512" y="562" width="86" height="66" rx="20" className="fill-[#c4dfbd] dark:fill-[#25402a]" />
      <g strokeWidth="13" strokeLinecap="round" className="stroke-white dark:stroke-[#3a3e46]">{ACROSS.map((y) => <path key={y} d={`M-900 ${y}H1900`} />)}{DOWN.map((x) => <path key={x} d={`M${x} -700V1400`} />)}</g>
      {trips.map((van) => <path key={van.id} d={`M${van.points.map((point) => point.join(" ")).join("L")}`} fill="none" strokeWidth={van.id === open ? 9 : 5} strokeLinejoin="round" strokeLinecap="round" className={`transition-[stroke-width] duration-300 ${van.id === open ? "stroke-[#1b1d21] dark:stroke-[#ffb938]" : "stroke-[#1b1d21]/25 dark:stroke-white/25"}`} />)}
      <rect x={DEPOT[0] - 19} y={DEPOT[1] - 19} width="38" height="38" rx="12" className="fill-[#1b1d21] dark:fill-white" />
      {stops.map((stop) => { const mark = trip.marks.find(({ id }) => id === stop.id); return <g key={stop.id} transform={`translate(${stop.at})`}><circle r={mark ? 17 : 10} strokeWidth="4" className={mark ? (mark.done ? "fill-[#1b1d21] stroke-white" : "fill-white stroke-[#1b1d21]") : stop.van ? "fill-white stroke-[#1b1d21]/50" : "fill-[#ffb938] stroke-[#1b1d21]"} />{mark && <text textAnchor="middle" dy="6.5" className={`text-[17px] font-extrabold ${mark.done ? "fill-white" : "fill-[#1b1d21]"}`}>{trip.marks.indexOf(mark) + 1}</text>}</g>; })}
      {trips.map((van) => <motion.g key={van.id} initial={false} animate={{ x: van.spot[0], y: van.spot[1] }} transition={{ duration: 1, ease: "linear" }} onClick={() => setOpen(van.id)} className="cursor-pointer"><motion.circle initial={false} r={20} animate={{ r: van.id === open ? 27 : 20 }} strokeWidth="5" className="fill-[#ffb938] stroke-[#1b1d21]" /><text textAnchor="middle" dy="7" className="fill-[#1b1d21] text-[20px] font-extrabold">{van.name[0]}</text></motion.g>)}
    </motion.svg>
  );
}

function MapPage({ trips, stops, open, setOpen, live, setLive, over, again }) {
  const trip = trips.find(({ id }) => id === open);
  const next = trip.marks.find(({ done }) => !done);
  return (
    <div className="flex h-full flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="relative isolate min-h-0 flex-1 overflow-hidden"><City trips={trips} stops={stops} open={open} setOpen={setOpen} /><button type="button" onClick={over ? again : () => setLive(!live)} className={`absolute bottom-4 left-4 flex min-h-12 items-center gap-2 rounded-full bg-card px-5 font-bold ${tap}`}>{over ? <><RotateCcw size={18} aria-hidden="true" />Start the day again</> : live ? <><Pause size={18} aria-hidden="true" className="fill-current" />Pause</> : <><Play size={18} aria-hidden="true" className="fill-current" />Go on</>}</button></div>
      <section aria-label="Van" className="flex max-h-[54%] min-h-0 flex-col bg-background p-4 lg:max-h-none lg:p-6">
        <div role="group" aria-label="Vans" className="grid grid-cols-3 gap-2">{trips.map((van) => <button key={van.id} type="button" aria-pressed={van.id === open} onClick={() => setOpen(van.id)} className={`flex items-center gap-2 rounded-[1.5rem] p-1.5 text-left font-bold transition-colors duration-300 [corner-shape:squircle] lg:flex-col lg:p-3 ${tap} ${van.id === open ? amber : "bg-muted"}`}><img src={photo(van.face)} alt="" className="size-10 rounded-[1.1rem] object-cover lg:aspect-square lg:size-auto lg:w-full" />{van.name}</button>)}</div>
        <motion.div key={open} tabIndex={0} role="region" aria-label={`Stops of ${trip.name}`} initial={open === "a" ? false : { opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, ease: EASE }} className="mt-4 min-h-0 overflow-y-auto rounded-2xl lg:mt-6 lg:flex-1">
          <h2 className="text-balance text-2xl font-extrabold leading-tight tracking-[-0.04em] lg:text-3xl">{!trip.on ? `${trip.name} is on a break` : next ? `${next.minutes} min to ${next.name}` : trip.marks.length ? "All stops done" : "Nothing to bring"}</h2>
          <ol className="mt-4">{trip.marks.map((mark, index) => <li key={mark.id} className="relative flex gap-4 pb-5 last:pb-1">{index < trip.marks.length - 1 && <span aria-hidden="true" className={`absolute bottom-0 left-[1.2rem] top-10 w-1 rounded-full transition-colors duration-500 ${mark.done ? "bg-foreground" : "bg-border"}`} />}<span aria-hidden="true" className={`grid size-10 shrink-0 place-items-center rounded-full font-extrabold transition-colors duration-500 ${mark.done ? "bg-foreground text-background" : mark === next ? amber : "bg-muted"}`}>{mark.done ? <Check size={19} strokeWidth={3} /> : index + 1}</span><p className="min-w-0 flex-1"><b className="block truncate font-bold">{mark.name}</b><span className="text-sm text-secondary">{mark.street}, {mark.box} boxes</span></p><span className="shrink-0 pt-0.5 text-sm font-bold tabular-nums">{mark.done ? "Done" : `${mark.minutes} min`}</span></li>)}</ol></motion.div>
      </section>
    </div>
  );
}

function Stops({ trips, stops, give }) {
  const [show, setShow] = useState("free");
  const [query, setQuery] = useState("");
  const words = query.trim().toLowerCase();
  const done = trips.flatMap(({ marks }) => marks).filter((mark) => mark.done).map(({ id }) => id);
  const free = stops.filter(({ van }) => !van);
  const shown = stops.filter((stop) => (words ? `${stop.name} ${stop.street}`.toLowerCase().includes(words) : show === "free" ? !stop.van : show === "done" ? done.includes(stop.id) : stop.van && !done.includes(stop.id)));
  const load = (van) => stops.filter((stop) => stop.van === van).reduce((sum, { box }) => sum + box, 0);
  return (
    <div className="h-full overflow-y-auto px-5 py-8 md:px-10 md:py-12"><div className="mx-auto max-w-6xl"><h2 aria-live="polite" className={title}>{free.length ? `${free.length} ${free.length === 1 ? "stop has" : "stops have"} no van yet` : "Every stop has a van"}</h2>
      <div className="mt-7 grid items-center gap-3 md:grid-cols-[minmax(0,1fr)_18rem]"><Chips label="Show" items={[["free", "No van"], ["going", "On the way"], ["done", "Done"]]} value={show} onChange={(next) => { setShow(next); setQuery(""); }} className="mx-0! px-0!" /><Input type="search" label="Search stops" labelClassName="sr-only" placeholder="Name or street" value={query} onChange={(event) => setQuery(event.target.value)} prefixIcon={Search} /></div>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><AnimatePresence initial={false} mode="popLayout">{shown.map((stop) => <motion.li key={stop.id} layout initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94 }} transition={{ duration: 0.3, ease: EASE }} className={`flex min-h-56 flex-col justify-between p-6 lg:min-h-72 ${soft} ${stop.van ? "bg-muted" : amber}`}><div className="flex items-start justify-between gap-3"><div><h3 className="text-2xl font-extrabold leading-tight tracking-[-0.04em]">{stop.name}</h3><p>{stop.street}</p></div><span className="flex shrink-0 items-center gap-1.5 font-bold"><Package size={19} aria-hidden="true" />{stop.box}<span className="sr-only"> boxes</span></span></div>
        {done.includes(stop.id) ? <p className="flex items-center gap-2 font-bold"><Check size={20} aria-hidden="true" />Brought by {trips.find(({ id }) => id === stop.van).name}</p> : <div role="group" aria-label={`Van for ${stop.name}`} className="grid grid-cols-3 gap-2">{trips.map((van) => { const on = stop.van === van.id; const full = !on && load(van.id) + stop.box > LOAD; return <button key={van.id} type="button" aria-pressed={on} disabled={on || full} onClick={() => give(stop.id, van.id)} className={`min-h-12 rounded-[1.1rem] text-sm font-bold transition-colors duration-300 ${tap} ${on ? "bg-[#1f1a10] text-white" : full ? "cursor-not-allowed bg-white text-[#575c65] line-through" : "bg-white text-[#1f1a10]"}`}>{van.name}</button>; })}</div>}</motion.li>)}</AnimatePresence></ul>
      {!shown.length && <p role="status" className="mt-2 text-lg text-secondary">Nothing here right now.</p>}
      <h2 className="mt-12 text-2xl font-extrabold tracking-[-0.04em]">Room in the vans</h2><ul className="mt-4 grid gap-4 md:grid-cols-3">{trips.map((van) => <li key={van.id}><p className="flex justify-between font-bold">{van.name}<span className="tabular-nums">{load(van.id)} of {LOAD} boxes</span></p><div aria-hidden="true" className="mt-2 h-8 overflow-hidden rounded-[1rem] lg:h-14 bg-muted"><motion.div initial={{ width: 0 }} animate={{ width: `${(load(van.id) / LOAD) * 100}%` }} transition={{ duration: 0.6, ease: EASE }} className="h-full rounded-[1rem] bg-[#ffb938]" /></div></li>)}</ul></div></div>
  );
}

function Drivers({ trips, turn, open, setOpen, go }) {
  const [day, setDay] = useState(4);
  const van = trips.find(({ id }) => id === open);
  const [called, setCalled] = useState(null);
  const finished = van.marks.filter(({ done }) => done).length;
  return (
    <div className="h-full overflow-y-auto px-5 py-8 md:px-10 md:py-12"><div className="mx-auto max-w-6xl"><h2 aria-live="polite" className={title}>{trips.filter(({ on }) => on).length} of {trips.length} drivers on the road</h2>
      <div className="mt-8 grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <ul className="grid content-start gap-3">{trips.map((item, order) => <li key={item.id}><Rise order={order} className={`flex items-center gap-3 p-3 transition-colors duration-300 ${soft} ${item.id === open ? amber : "bg-muted"}`}><button type="button" aria-pressed={item.id === open} onClick={() => setOpen(item.id)} className={`flex min-w-0 flex-1 items-center gap-4 rounded-[1.5rem] text-left ${tap}`}><img src={photo(item.face)} alt="" className="size-18 rounded-[1.5rem] object-cover [corner-shape:squircle]" /><span><b className="block text-xl font-extrabold tracking-tight">{item.name}</b>{item.on ? "On the road" : "On a break"}</span></button><Flip label={`${item.name} is on the road`} on={item.on} onChange={(on) => turn(item.id, on)} track={item.id === open ? "bg-[#1f1a10]" : undefined} /></Rise></li>)}</ul>
        <motion.section key={open} aria-label={van.name} initial={{ opacity: 0, x: 22 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35, ease: EASE }} className={`grid gap-7 bg-muted p-6 md:p-9 xl:grid-cols-[14rem_minmax(0,1fr)] ${soft}`}><div className="grid content-start justify-items-center gap-5 text-center"><Ring value={finished} max={Math.max(1, van.marks.length)} className="size-48" stroke={12} track="stroke-background" line="stroke-[#ffb938]"><b className="block text-5xl font-extrabold tracking-[-0.05em]">{finished}/{van.marks.length}</b>stops</Ring><Button size="lg" className="rounded-full!" iconBefore={<Phone size={18} aria-hidden="true" />} onClick={() => setCalled(called === open ? null : open)}>{called === open ? "Hang up" : `Call ${van.name}`}</Button><button type="button" onClick={() => go("map")} className={`min-h-11 rounded-full px-4 font-bold underline underline-offset-4 ${tap}`}>See on the map</button></div>
          <div><h3 aria-live="polite" className="text-2xl font-extrabold tracking-[-0.04em]"><Count value={van.week[day][1]} /> stops on {van.week[day][0]}</h3><div className="mt-5"><Bars label="Stops per day" data={van.week} value={day} onChange={setDay} format={(value) => `${value} stops`} className="h-64 md:h-80 lg:h-[27rem]" onClass="bg-[#ffb938]" offClass="bg-background" /></div></div></motion.section>
      </div></div></div>
  );
}

const PAGES = { map: MapPage, stops: Stops, drivers: Drivers };
