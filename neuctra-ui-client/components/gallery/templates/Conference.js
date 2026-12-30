"use client";

import { useRef, useState } from "react";
import { Schibsted_Grotesk } from "next/font/google";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowRight, BedDouble, Bookmark, Bus, Check, Coffee, Compass, Fish, Footprints, Map as MapIcon, Mic, Minus, Mountain, Pencil, Plane, Plus, Ship, Ticket, Train, Users } from "lucide-react";
import { Ask, EASE, euro, Faq, focus, Go, Menu, NavLinks, Num, Photo, Picks, press, Reveal, Site, SPRING, wrap } from "./siteKit";

const font = Schibsted_Grotesk({ subsets: ["latin"], display: "swap", preload: false });
const LINKS = [["Programme", "#programme"], ["Speakers", "#speakers"], ["Workshops", "#workshops"], ["Getting around", "#compass"], ["Tickets", "#tickets"]];
const h2 = "text-balance text-5xl font-extrabold leading-[0.95] tracking-[-0.045em] sm:text-7xl";

const TALKS = [
  { id: 1, day: "Thu", time: "09:30", title: "The first line", who: "Lena Voss", kind: "Talk", text: "Every map starts with one line somebody was brave enough to draw." },
  { id: 2, day: "Thu", time: "11:00", title: "Maps that admit what they do not know", who: "Idris Kane", kind: "Talk", text: "How to draw a gap without hiding it." },
  { id: 3, day: "Thu", time: "14:00", title: "Draw your own town", who: "Petra Lund", kind: "Workshop", text: "From memory, in ink, without a phone." },
  { id: 4, day: "Thu", time: "16:30", title: "The sound of a coastline", who: "Jonas Aker", kind: "Talk", text: "Thirty years of recordings along one fjord." },
  { id: 5, day: "Fri", time: "09:30", title: "Rivers move, borders do not", who: "Sol Reyes", kind: "Talk", text: "What happens to a village when the water changes its mind." },
  { id: 6, day: "Fri", time: "11:00", title: "Open data, closed doors", who: "Hana Mori", kind: "Panel", text: "Four people who disagree, one table, no slides." },
  { id: 7, day: "Fri", time: "13:30", title: "A walk with no route", who: "Everyone", kind: "Outside", text: "We leave together. Nobody promises when we return." },
  { id: 8, day: "Fri", time: "17:00", title: "The last blank spot", who: "Emil Strand", kind: "Talk", text: "It is smaller than you think, and closer." },
];
const KINDS = { Talk: Mic, Workshop: Pencil, Panel: Users, Outside: Footprints };
const PEOPLE = [["Lena Voss", "Draws ski maps by hand", "Alps", [30, 62, 88, 60, 74, 40]], ["Idris Kane", "Maps cities that change weekly", "Lagos", [20, 34, 30, 52, 44, 66]], ["Petra Lund", "Teaches children to get lost", "Malmö", [44, 36, 50, 42, 54, 38]], ["Sol Reyes", "Follows rivers for a living", "Paraná", [70, 52, 58, 34, 30, 12]], ["Hana Mori", "Keeps an archive of wrong maps", "Kyoto", [24, 72, 38, 80, 46, 58]], ["Jonas Aker", "Records the sea from a kayak", "Bergen", [50, 24, 62, 30, 82, 90]]];
const SHOPS = [["Ink and coastlines", "map-lake", "An old engraved map full of small mountains and rivers", "Thu 14:00", 16, 5], ["Read a compass, really", "map-hand", "A hand holding a compass over a map with pins", "Thu 15:30", 12, 2], ["A table, a town, two hours", "map-table", "A big table with paper, pens and small tools", "Fri 14:00", 20, 9]];
const PLACES = [["Harbour Hall", 0, 0, Mic, "Everything happens here. Two rooms, one long corridor with good chairs."], ["Fish market", 62, 6, Fish, "Lunch if you skip ours. Try the soup."], ["Mountain railway", 118, 11, Mountain, "Eight minutes up. Best view before nine."], ["Train station", 171, 14, Train, "Trains to Oslo take seven hours, all of them pretty."], ["Hotel street", 228, 9, BedDouble, "Four hotels with our rooms, all under ten minutes on foot."], ["Old wharf", 304, 4, Ship, "Wooden houses, narrow alleys, the Thursday dinner."]];
const COMING = { Plane: [Plane, "Airport to the hall", "45 minutes", "The light rail stops 300 metres from the door. Buy the ticket on the platform."], Train: [Train, "Oslo to Bergen", "6 hours 40", "Sit on the left side. We are not joking."], Boat: [Ship, "Stavanger to Bergen", "5 hours", "Arrives in the harbour, right next to the hall."], Bus: [Bus, "From the fjords", "2 to 4 hours", "Goes every hour until eight in the evening."] };
const TICKETS = [["Both days", 320, "All talks, one workshop, two lunches, the dinner"], ["One day", 190, "Thursday or Friday, with lunch"], ["Student", 60, "Both days. Bring your card, not your excuse"]];
const FAQ = [["Do I have to know anything about maps?", "No. About a third of the hall has never drawn one. They ask the best questions."], ["Will there be recordings?", "Of the talks, yes, two weeks later. Not of the walk. You had to be there."], ["What language is it in?", "English, spoken slowly by people from many places."], ["Can I give my ticket to someone else?", "Until the evening before. Send us the new name and that is it."], ["Is the hall easy to enter with a wheelchair?", "Yes, both rooms and all toilets. The walk has a flat version that ends at the same café."]];

function Ring({ index, x, y }) {
  const pull = 1 - index / 15;
  const dx = useTransform(x, (value) => value * pull);
  const dy = useTransform(y, (value) => value * pull);
  const r = 26 + index * 44;
  return <motion.path style={{ x: dx, y: dy }} d={`M${640 - r} 400C${640 - r} ${400 - r * 0.9} ${640 - r * 0.3} ${400 - r * 0.7} ${640 + r * 0.2} ${400 - r * 0.85}S${640 + r * 1.2} ${400 - r * 0.2} ${640 + r} ${400 + r * 0.3}S${640 + r * 0.1} ${400 + r} ${640 - r * 0.4} ${400 + r * 0.8}S${640 - r} ${400 + r * 0.4} ${640 - r} 400Z`} fill="none" stroke="currentColor" strokeWidth={index % 4 ? 1.6 : 3.4} opacity={index % 4 ? 0.5 : 0.8} />;
}

/** The peak of the map follows your pointer. */
function Hero() {
  const still = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const x = useSpring(px, { stiffness: 40, damping: 14 });
  const y = useSpring(py, { stiffness: 40, damping: 14 });
  const follow = (event) => {
    if (still || event.pointerType !== "mouse") return;
    const edge = event.currentTarget.getBoundingClientRect();
    px.set(((event.clientX - edge.left) / edge.width - 0.62) * 420);
    py.set(((event.clientY - edge.top) / edge.height - 0.5) * 320);
  };
  return (
    <section className="p-3"><div onPointerMove={follow} className="relative isolate flex min-h-[min(calc(100svh-1.5rem),62rem)] flex-col justify-between overflow-hidden rounded-[2.5rem] bg-primary text-primary-foreground">
      <svg aria-hidden="true" viewBox="0 0 1000 800" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 -z-10 size-full">{Array.from({ length: 16 }, (_, index) => <Ring key={index} index={index} x={x} y={y} />)}<motion.path d="M90 720C200 640 180 520 320 540S470 360 640 400" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeDasharray="1 18" /><circle cx="90" cy="720" r="12" fill="currentColor" /><motion.path style={{ x, y }} d="M640 402V340l44 18-44 18" fill="currentColor" stroke="currentColor" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" /></svg>
      <header className="m-3 flex h-16 items-center justify-between rounded-full bg-background pl-6 pr-2 text-foreground"><a href="#top" className={`flex items-center gap-2 rounded-full text-lg font-extrabold tracking-tight ${focus}`}><Compass size={22} aria-hidden="true" className="text-primary" />Contour 26</a><NavLinks links={LINKS} /><div className="flex items-center gap-1"><Go href="#tickets" className="min-h-12 px-5 text-sm max-sm:hidden">Get a ticket</Go><Menu links={LINKS} action="Ask us something" /></div></header>
      <h1 className="text-balance px-5 text-[21vw] font-extrabold leading-[0.78] tracking-[-0.075em] sm:px-10 lg:text-[17vw]">Two days of maps</h1>
      <div className="grid gap-3 p-3 sm:grid-cols-3">{[["17 and 18 September", "Two days, eight sessions, one walk"], ["Harbour Hall, Bergen", "Between the mountain and the ferry"], ["For people who make maps", "And for people who ignore them"]].map(([name, text]) => <p key={name} className="rounded-[1.75rem] bg-background p-5 text-foreground"><b className="block text-xl font-bold tracking-tight">{name}</b><span className="text-secondary">{text}</span></p>)}</div>
    </div></section>
  );
}

function Programme({ mine, setMine }) {
  const [view, setView] = useState("Thu");
  const [open, setOpen] = useState(1);
  const shown = TALKS.filter((talk) => (view === "Mine" ? mine.includes(talk.id) : talk.day === view));
  return (
    <section id="programme" className={`${wrap} py-16 lg:py-24`}><Reveal className="flex flex-wrap items-end justify-between gap-6"><h2 className={h2}>The route</h2><Picks label="Day" value={view} onChange={setView} options={[["Thu", "Thursday"], ["Fri", "Friday"], ["Mine", `My route (${mine.length})`]]} /></Reveal>
      <ol className="mt-10 min-h-[34rem] space-y-3"><AnimatePresence mode="popLayout" initial={false}>{shown.map((talk) => {
        const saved = mine.includes(talk.id);
        const on = open === talk.id;
        const Icon = KINDS[talk.kind];
        return (
          <motion.li key={talk.id} layout initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }} transition={{ duration: 0.4, ease: EASE }} className={`overflow-hidden rounded-[2rem] transition-colors duration-300 ${on ? "bg-primary text-primary-foreground" : "bg-card"}`}>
            <div className="flex items-center gap-2 pr-4 sm:pr-6"><h3 className="min-w-0 flex-1"><button type="button" aria-expanded={on} onClick={() => setOpen(on ? 0 : talk.id)} className={`grid w-full cursor-pointer gap-x-8 gap-y-1 rounded-[2rem] p-5 text-left sm:grid-cols-[6.5rem_1fr_auto] sm:items-center sm:p-7 ${focus}`}><span className="text-xl font-bold">{view === "Mine" && `${talk.day} `}{talk.time}</span><span className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{talk.title}</span><span className="flex items-center gap-2 font-medium"><Icon size={18} aria-hidden="true" />{talk.who}</span></button></h3>
              <button type="button" aria-pressed={saved} aria-label={`${saved ? "Remove" : "Save"} ${talk.title}`} onClick={() => setMine(saved ? mine.filter((id) => id !== talk.id) : [...mine, talk.id])} className={`grid size-12 shrink-0 cursor-pointer place-items-center rounded-full ${press} ${focus} ${saved ? "bg-foreground text-background" : "bg-muted text-foreground"}`}><motion.span key={saved} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={SPRING}><Bookmark size={20} aria-hidden="true" className={saved ? "fill-current" : ""} /></motion.span></button></div>
            <AnimatePresence initial={false}>{on && <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={{ duration: 0.35, ease: EASE }} className="overflow-hidden"><p className="px-5 pb-6 text-lg sm:pl-[10.25rem]">{talk.text}</p></motion.div>}</AnimatePresence>
          </motion.li>
        );
      })}</AnimatePresence>{!shown.length && <li className="rounded-[2rem] bg-muted py-24 text-center text-lg text-secondary">Save a session and your own route starts here.</li>}</ol></section>
  );
}

/** Each speaker gets a height profile instead of a portrait. */
function Speakers() {
  return (
    <section id="speakers" className="px-3"><div className="rounded-[2.5rem] bg-[#12312b] py-16 text-[#f3efe2] lg:py-24"><div className={wrap}><Reveal className="flex flex-wrap items-end justify-between gap-6"><h2 className={`${h2} max-w-3xl`}>Six people who took the long way</h2></Reveal>
      <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{PEOPLE.map(([name, text, place, heights], index) => { const line = heights.map((height, step) => `${step * 64} ${150 - height}`).join("L"); return <Reveal as="li" key={name} order={index % 3} className="group flex h-80 flex-col sm:h-96 justify-between overflow-hidden rounded-[2rem] bg-white/8 transition-colors duration-500 hover:bg-[#f3efe2] hover:text-[#12312b]"><div className="flex items-start justify-between p-6"><h3 className="max-w-[9rem] text-4xl font-extrabold leading-[0.95] tracking-[-0.04em]">{name}</h3><span className="rounded-full bg-white/12 px-4 py-1.5 font-semibold group-hover:bg-[#12312b]/10">{place}</span></div><p className="px-6 text-lg">{text}</p><svg aria-hidden="true" viewBox="0 0 320 150" preserveAspectRatio="none" className="h-36 w-full origin-bottom transition-transform duration-700 ease-out group-hover:scale-y-125 motion-reduce:transform-none"><path d={`M0 150L${line}L320 150Z`} fill="#f26a3d" stroke="#f26a3d" strokeLinejoin="round" strokeWidth="6" /></svg></Reveal>; })}</ul></div></div></section>
  );
}

function Workshops() {
  const [picked, setPicked] = useState(null);
  return (
    <section id="workshops" className={`${wrap} py-16 lg:py-24`}><Reveal className="grid gap-5 lg:grid-cols-2 lg:items-end"><h2 className={h2}>Get ink on your hands</h2><p className="max-w-md text-lg leading-8 text-secondary">One workshop is part of the two-day ticket. Seats are real seats, so there are not many.</p></Reveal>
      <ul className="mt-10 grid gap-4 lg:grid-cols-3">{SHOPS.map(([name, photo, alt, when, seats, free], index) => { const on = picked === index; return <Reveal as="li" key={name} order={index} className="flex flex-col rounded-[2.25rem] bg-card p-3"><Photo name={photo} alt={alt} tall={photo === "map-hand"} className="h-64 rounded-[1.75rem]" /><div className="flex flex-1 flex-col p-4"><p className="font-semibold text-primary">{when}</p><h3 className="mt-1 text-3xl font-bold leading-tight tracking-tight">{name}</h3><div role="img" aria-label={`${free - (on ? 1 : 0)} of ${seats} seats free`} className="my-6 flex flex-wrap gap-1.5">{Array.from({ length: seats }, (_, seat) => { const yours = on && seat === seats - free; const taken = seat < seats - free; return <motion.span key={seat} animate={{ scale: yours ? [1, 1.5, 1] : 1 }} className={`size-6 rounded-lg ${yours ? "bg-primary" : taken ? "bg-foreground/70" : "bg-muted"}`} />; })}</div><button type="button" aria-pressed={on} onClick={() => setPicked(on ? null : index)} className={`mt-auto flex min-h-13 cursor-pointer items-center justify-center gap-2 rounded-full font-semibold ${press} ${focus} ${on ? "bg-primary text-primary-foreground" : "bg-foreground text-background"}`}>{on ? <><Check size={18} aria-hidden="true" />This seat is yours</> : `Take one of ${free} seats`}</button></div></Reveal>; })}</ul></section>
  );
}

function CompassDial() {
  const [at, setAt] = useState(1);
  const [turn, setTurn] = useState(PLACES[1][1]);
  const [name, , minutes, Icon, text] = PLACES[at];
  const point = (index) => {
    const by = (((PLACES[index][1] - turn) % 360) + 540) % 360 - 180;
    setTurn(turn + by);
    setAt(index);
  };
  return (
    <section id="compass" className="px-3"><div className="rounded-[2.5rem] bg-card py-16 lg:py-24"><div className={`${wrap} grid items-center gap-12 lg:grid-cols-2`}>
      <div role="group" aria-label="Places around the hall" className="relative mx-auto aspect-square w-full max-w-[34rem]"><svg aria-hidden="true" viewBox="0 0 400 400" className="size-full"><circle cx="200" cy="200" r="150" className="fill-muted" />{Array.from({ length: 72 }, (_, tick) => <path key={tick} d={`M200 ${tick % 6 ? 62 : 56}V72`} stroke="currentColor" strokeWidth={tick % 6 ? 1.5 : 3} transform={`rotate(${tick * 5} 200 200)`} strokeLinecap="round" />)}<motion.g initial={false} animate={{ rotate: turn }} transition={{ type: "spring", stiffness: 60, damping: 8 }} style={{ transformOrigin: "200px 200px" }}><path d="M200 84 222 200H178Z" className="fill-primary" /><path d="M200 316 222 200H178Z" fill="currentColor" /></motion.g><circle cx="200" cy="200" r="13" className="fill-card" /></svg>
        {PLACES.slice(1).map(([label, angle, , PlaceIcon], index) => { const rad = ((angle - 90) * Math.PI) / 180; const on = at === index + 1; return <button key={label} type="button" aria-label={label} aria-pressed={on} onClick={() => point(index + 1)} style={{ left: `${(50 + Math.cos(rad) * 43).toFixed(2)}%`, top: `${(50 + Math.sin(rad) * 43).toFixed(2)}%` }} className={`absolute grid size-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full transition-all duration-300 sm:size-16 ${focus} ${on ? "scale-110 bg-primary text-primary-foreground" : "bg-foreground text-background"}`}><PlaceIcon size={24} aria-hidden="true" /></button>; })}</div>
      <div><Reveal><h2 className={h2}>Which way is dinner?</h2></Reveal><div aria-live="polite" className="mt-8 min-h-52"><AnimatePresence mode="wait" initial={false}><motion.div key={name} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.25, ease: EASE }}><p className="flex items-center gap-3 text-3xl font-bold tracking-tight"><Icon size={30} aria-hidden="true" className="text-primary" />{name}</p><p className="mt-3 max-w-md text-lg leading-8 text-secondary">{text}</p><p className="mt-4 inline-flex items-center gap-2 rounded-full bg-muted px-5 py-2.5 font-semibold"><Footprints size={18} aria-hidden="true" />{minutes} minutes on foot</p></motion.div></AnimatePresence></div><Picks label="Place" className="mt-4" value={name} onChange={(next) => point(PLACES.findIndex(([label]) => label === next))} options={PLACES.slice(1).map(([label]) => label)} off="bg-muted text-foreground" /></div>
    </div></div></section>
  );
}

function Coming() {
  const [by, setBy] = useState("Train");
  const [, from, time, text] = COMING[by];
  return (
    <section className={`${wrap} py-16 lg:py-24`}><div className="relative overflow-hidden rounded-[2.5rem]"><Photo name="map-wharf" alt="Coloured wooden houses along the harbour in Bergen" className="h-[44rem] lg:h-[38rem]" /><div className="absolute inset-x-3 bottom-3 rounded-[2rem] bg-background p-6 text-foreground sm:p-8 lg:right-auto lg:w-[34rem]"><h2 className="text-4xl font-extrabold tracking-[-0.04em] sm:text-5xl">Coming by</h2><div role="group" aria-label="Coming by" className="mt-5 flex gap-2">{Object.entries(COMING).map(([label, [Icon]]) => <button key={label} type="button" aria-label={label} aria-pressed={by === label} onClick={() => setBy(label)} className={`relative isolate grid h-14 flex-1 cursor-pointer place-items-center rounded-2xl ${focus} ${by === label ? "text-primary-foreground" : "bg-muted"}`}>{by === label && <motion.span layoutId="coming" aria-hidden="true" transition={SPRING} className="absolute inset-0 -z-10 rounded-2xl bg-primary" />}<Icon size={24} aria-hidden="true" /></button>)}</div><motion.div key={by} aria-live="polite" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }} className="mt-6 min-h-36"><p className="font-semibold text-secondary">{from}</p><p className="text-4xl font-bold tracking-tight">{time}</p><p className="mt-2 leading-7 text-secondary">{text}</p></motion.div></div></div></section>
  );
}

/** Photos from last year sit on a map and spread as you scroll. */
function LastYear() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const left = useTransform(scrollYProgress, [0, 1], ["60%", "0%"]);
  const right = useTransform(scrollYProgress, [0, 1], ["-60%", "0%"]);
  const tilt = useTransform(scrollYProgress, [0, 1], [0, -5]);
  const back = useTransform(scrollYProgress, [0, 1], [0, 5]);
  return (
    <section ref={ref} className="overflow-hidden px-3 py-16 lg:py-24"><div className={wrap}><Reveal><h2 className={`${h2} mx-auto max-w-4xl text-center`}>Last year, 340 people and one working printer</h2></Reveal><div className="mt-14 grid grid-cols-3 items-center gap-3 sm:gap-6"><motion.div style={{ x: left, rotate: tilt }}><Photo name="map-compass" tall alt="Hands on a map with coffee and a compass" className="h-60 rounded-[1.5rem] sm:h-[30rem] sm:rounded-[2.5rem]" /></motion.div><Photo name="audience" alt="A dark full hall watching the stage" className="relative z-10 h-72 rounded-[1.5rem] sm:h-[36rem] sm:rounded-[2.5rem]" /><motion.div style={{ x: right, rotate: back }}><Photo name="map-old" alt="An old compass by a wooden window" className="h-60 rounded-[1.5rem] sm:h-[30rem] sm:rounded-[2.5rem]" /></motion.div></div></div></section>
  );
}

function Tickets() {
  const [counts, setCounts] = useState([1, 0, 0]);
  const total = TICKETS.reduce((sum, [, price], index) => sum + price * counts[index], 0);
  const many = counts.reduce((sum, count) => sum + count, 0);
  const change = (index, by) => setCounts(counts.map((count, place) => (place === index ? Math.min(9, Math.max(0, count + by)) : count)));
  return (
    <section id="tickets" className="px-3"><div className="rounded-[2.5rem] bg-primary py-16 text-primary-foreground lg:py-24"><div className={wrap}><Reveal><h2 className={h2}>Tickets</h2></Reveal>
      <ul className="mt-10 space-y-3">{TICKETS.map(([name, price, text], index) => <Reveal as="li" key={name} order={index} className="relative grid items-center gap-5 rounded-[2rem] bg-background p-6 text-foreground sm:grid-cols-[1fr_auto_auto] sm:gap-10 sm:px-10"><span aria-hidden="true" className="absolute -left-4 top-1/2 size-8 -translate-y-1/2 rounded-full bg-primary" /><span aria-hidden="true" className="absolute -right-4 top-1/2 size-8 -translate-y-1/2 rounded-full bg-primary" /><div><h3 className="text-3xl font-bold tracking-tight">{name}</h3><p className="mt-1 text-secondary">{text}</p></div><p className="text-5xl font-extrabold tracking-[-0.05em] tabular-nums">{euro(price)}</p>
        <div role="group" aria-label={`${name} tickets`} className="flex items-center gap-2"><button type="button" aria-label={`One ${name} ticket less`} disabled={!counts[index]} onClick={() => change(index, -1)} className={`grid size-12 cursor-pointer place-items-center rounded-full bg-muted disabled:cursor-default disabled:opacity-40 ${press} ${focus}`}><Minus size={18} aria-hidden="true" /></button><output className="w-8 text-center text-2xl font-bold tabular-nums">{counts[index]}</output><button type="button" aria-label={`One ${name} ticket more`} onClick={() => change(index, 1)} className={`grid size-12 cursor-pointer place-items-center rounded-full bg-foreground text-background ${press} ${focus}`}><Plus size={18} aria-hidden="true" /></button></div></Reveal>)}</ul>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-6 px-2"><p className="text-xl font-semibold">{many === 1 ? "1 ticket" : `${many} tickets`}, <span className="text-4xl font-extrabold tracking-tight"><Num value={total} format={euro} /></span></p><Go tone="plain" className={many ? "" : "pointer-events-none opacity-60"}><Ticket size={19} aria-hidden="true" />{many ? "Continue" : "Pick a ticket first"}</Go></div></div></div></section>
  );
}

export default function Conference() {
  const [mine, setMine] = useState([3]);
  const [about, setAbout] = useState("Tickets");
  return (
    <Site font={font} light={["#b83a10", "#ffffff", "#f6f1e3", "#1d1a14", "#5d5648", "#eae2cd", "#fffcf4", "#dbd1b8"]} dark={["#cf4112", "#ffffff", "#12110d", "#f6f1e3", "#c2b9a5", "#26231b", "#1b1913", "#3d382b", "#ff8a5c"]}>
      <main>
        <Hero />
        <section className={`${wrap} grid gap-10 py-16 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:py-28`}><Reveal><p className="text-balance text-4xl font-bold leading-[1.08] tracking-[-0.035em] sm:text-6xl">A phone tells you where you are. It never asks if you like it there.</p></Reveal><Reveal order={1}><p className="text-lg leading-8 text-secondary">Contour is two days of talks, ink and walking. We look at how maps are made, who gets to make them, and what is left out.</p><Go href="#programme" tone="dark" className="mt-6">See the route <ArrowRight size={18} aria-hidden="true" /></Go></Reveal></section>
        <section aria-label="In short" className="px-3"><ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[[Mic, "8", "sessions, never two at once"], [Pencil, "3", "workshops with real ink"], [Coffee, "5", "long breaks, on purpose"], [MapIcon, "1", "paper map for everyone"]].map(([Icon, value, text], order) => <Reveal as="li" key={text} order={order} from="grow" className="flex h-56 flex-col justify-between rounded-[2rem] bg-muted p-5 sm:p-6"><Icon size={28} aria-hidden="true" className="text-primary" /><p><b className="block text-7xl font-extrabold leading-none tracking-[-0.06em]">{value}</b><span className="mt-2 block text-secondary">{text}</span></p></Reveal>)}</ul></section>
        <Programme mine={mine} setMine={setMine} />
        <Speakers />
        <Workshops />
        <CompassDial />
        <Coming />
        <Tickets />
        <LastYear />
        <section id="questions" className={`${wrap} grid gap-10 pb-16 lg:grid-cols-[1fr_1.6fr] lg:pb-24`}><Reveal><h2 className={`${h2} lg:sticky lg:top-10`}>If you feel lost already</h2></Reveal><Faq items={FAQ} /></section>
        <section id="contact" className="px-3 pb-3"><div className="grid gap-3 lg:grid-cols-2"><div className="relative min-h-96 overflow-hidden rounded-[2.5rem]"><Photo name="map-bergen" alt="Brick gables and red roofs under the green hill of Bergen" className="absolute inset-0" /><div className="absolute inset-x-3 bottom-3 rounded-[2rem] bg-primary p-6 text-primary-foreground sm:p-8"><h2 className="text-5xl font-extrabold leading-[0.95] tracking-[-0.045em]">See you by the water</h2><p className="mt-3 text-lg">Doors open at half past eight. Coffee too.</p></div></div><div className="rounded-[2.5rem] bg-card p-6 sm:p-12"><Ask button="Send" done="One of three people reads this today and writes back tomorrow." text="Your question" extra={<div className="sm:col-span-2"><p className="mb-2 text-sm font-medium">What is it about?</p><Picks label="Topic" value={about} onChange={setAbout} options={["Tickets", "Groups", "Speaking", "Helping out"]} off="bg-muted text-foreground" /></div>} /></div></div></section>
      </main>
      <footer className="p-3 pt-0"><div className="relative isolate overflow-hidden rounded-[2.5rem] bg-[#12312b] p-6 text-[#f3efe2] sm:p-12"><svg aria-hidden="true" viewBox="0 0 1000 300" preserveAspectRatio="none" className="absolute inset-0 -z-10 size-full opacity-25">{Array.from({ length: 9 }, (_, line) => <path key={line} d={`M0 ${300 - line * 26}C200 ${220 - line * 34} 340 ${330 - line * 30} 520 ${210 - line * 20}S820 ${290 - line * 36} 1000 ${190 - line * 24}`} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />)}</svg><div className="flex flex-wrap justify-between gap-10"><p className="text-5xl font-extrabold leading-[0.95] tracking-[-0.05em] sm:text-7xl">Bring<br />good shoes</p><nav aria-label="Footer" className="grid gap-1">{LINKS.map(([label, href]) => <a key={href} href={href} className="flex min-h-9 items-center font-semibold underline-offset-4 hover:underline">{label}</a>)}</nav><address className="not-italic leading-8">Harbour Hall, Bergen<br /><a href="mailto:hello@contour26.example" className="font-semibold underline underline-offset-4">hello@contour26.example</a><br />A sample event with sample prices</address></div></div></footer>
    </Site>
  );
}
