"use client";

import { useEffect, useRef, useState } from "react";
import { Geist } from "next/font/google";
import { AnimatePresence, animate, motion, useReducedMotion } from "framer-motion";
import { Slider } from "@neuctra/ui";
import { ArrowRight, ArrowUpRight, Grip, Plus, X } from "lucide-react";
import { Ask, EASE, Faq, focus, Num, Photo, press, Reveal, Site, SPRING, wrap } from "./siteKit";
import { Pop } from "./sheetKit";

const font = Geist({ subsets: ["latin"], display: "swap", preload: false });
const LINKS = [["The arm", "#arm"], ["Plan a line", "#line"], ["Where we are", "#sites"], ["Questions", "#questions"]];
const h2 = "text-balance text-4xl font-medium leading-[1.03] tracking-[-0.045em] sm:text-6xl";
const slate = "bg-[#263238] text-white";
const white = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white";

// Place on the photo in percent, name, text.
const PARTS = [[62, 23, "Wrist", "Turns without oil. Nothing can drip into an open vial."], [80, 30, "Gripper", "Steel fingers that come off in ten seconds and go into the steriliser."], [40, 53, "Closed table", "One pressed sheet with no screws, so there is no gap to clean."], [52, 84, "Wheels", "It drives to the next room by itself and locks onto the floor there."]];
// Name, length in metres, weeks to build, what it does.
const MODULES = [["Wash", 2.4, 3, "Rinses vials with hot water, upside down"], ["Sterilise", 3.1, 4, "A tunnel at 300 degrees"], ["Fill", 3.6, 6, "Eight needles, weighed one by one"], ["Freeze-dry", 5.2, 9, "Turns liquid into a cake that keeps"], ["Cap", 1.8, 2, "Closes and presses the metal ring"], ["Inspect", 2.6, 4, "Six cameras look for glass and lint"], ["Pack", 3, 3, "Trays, labels and boxes"]];
// Name, latitude, longitude, what happens there.
const SITES = [["Basel", 47.6, 7.6, "Head office and the test hall. Bring your vials and watch them run."], ["Cork", 51.9, -8.5, "Where the arms are built and washed for the first time."], ["Boston", 42.4, -71.1, "Service for North America, with parts on the shelf."], ["Singapore", 1.4, 103.8, "Service for Asia. Someone picks up the phone at night."], ["Nagoya", 35.2, 136.9, "The camera team. They teach machines to see lint."]];
const FAQ = [["Does it fit into a room we already have?", "Usually. The narrowest part is ninety centimetres wide and passes a normal door."], ["How long does it take from order to first vial?", "Between five and eleven months. The planner above gives you the number for your line."], ["Who keeps it running?", "Your own people. We train them for two weeks and stay for the first month."], ["Can one line fill several products?", "Yes. Changing over takes about forty minutes, because everything that touches the product comes off in one piece."], ["What papers do we get?", "The full test file for your inspectors, on paper and as data, before the line leaves our hall."]];

function Arm() {
  const [part, setPart] = useState(0);
  const [, , name, text] = PARTS[part];
  return (
    <section id="arm" className={`${wrap} py-20 lg:py-28`}><div className="grid gap-3 lg:grid-cols-[1fr_1fr]"><div className="relative aspect-[2/3] max-h-[46rem] w-full overflow-hidden rounded-3xl bg-[#8d9db4]"><img src="/gallery/photos/bio-robot.webp" alt="A robot arm on a white cart with wheels" width={900} height={1350} loading="lazy" className="absolute inset-0 size-full object-cover" />{PARTS.map(([x, y, label], order) => <button key={label} type="button" aria-label={label} aria-pressed={part === order} onClick={() => setPart(order)} style={{ left: `${x}%`, top: `${y}%` }} className={`absolute grid size-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full border-4 border-white transition-colors duration-300 ${white} ${part === order ? "bg-[#c2410c] text-white" : "bg-[#263238] text-white hover:bg-[#c2410c]"}`}><Plus size={17} aria-hidden="true" className={`transition-transform duration-300 ${part === order ? "rotate-45" : ""}`} /></button>)}</div>
      <div className="flex flex-col justify-between gap-12 rounded-3xl bg-card p-6 sm:p-10"><h2 className={h2}>An arm that is easy to wash</h2><div><div aria-live="polite" className="min-h-40"><AnimatePresence mode="wait" initial={false}><motion.div key={part} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: EASE }}><h3 className="text-4xl font-medium tracking-[-0.04em]">{name}</h3><p className="mt-4 max-w-md text-xl leading-8 text-secondary">{text}</p></motion.div></AnimatePresence></div>
        <div role="group" aria-label="Parts" className="mt-6 grid grid-cols-2 gap-2">{PARTS.map(([, , label], order) => <button key={label} type="button" aria-pressed={part === order} onClick={() => setPart(order)} className={`relative isolate min-h-14 cursor-pointer rounded-2xl px-5 text-left text-lg font-medium ${focus} ${part === order ? "text-primary-foreground" : "bg-background"}`}>{part === order && <motion.span layoutId="part" transition={SPRING} aria-hidden="true" className="absolute inset-0 -z-10 rounded-2xl bg-primary" />}{label}</button>)}</div></div></div></div></section>
  );
}

function Line() {
  const [used, setUsed] = useState(["Wash", "Sterilise", "Fill", "Cap", "Inspect"]);
  const [speed, setSpeed] = useState(120);
  const list = MODULES.filter(([name]) => used.includes(name));
  const metres = list.reduce((sum, item) => sum + item[1], 0);
  // Sample rules: the slowest part sets the start, each other part adds a little.
  const months = list.length ? Math.round(3 + Math.max(...list.map((item) => item[2])) / 2.2 + list.length * 0.35 + speed / 250) : 0;
  const people = list.length ? Math.ceil(list.length / 3 + speed / 200) : 0;
  return (
    <section id="line" className="px-3"><div className={`rounded-3xl ${slate}`}><div className={`${wrap} py-16 lg:py-24`}><div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-end"><h2 className={h2}>Plan your filling line</h2><div className="[--color-foreground:#fff] [--color-muted-foreground:#d5dde0] [--color-primary:#ff8a4c] [--muted:#4b5b63] [--primary:#ff8a4c]"><Slider label="Vials a minute" min={20} max={400} step={20} value={speed} onChange={setSpeed} showValue size="lg" /></div></div>
      <div role="group" aria-label="Machines in the line" className="mt-10 grid gap-2 sm:grid-cols-2 lg:flex lg:h-72">{MODULES.map(([name, length, , text]) => { const on = used.includes(name); return <button key={name} type="button" aria-pressed={on} onClick={() => setUsed(on ? used.filter((item) => item !== name) : [...used, name])} style={{ flexGrow: on ? length : 1.6 }} className={`flex min-h-28 min-w-0 cursor-pointer flex-col justify-between gap-3 rounded-2xl p-4 text-left transition-[flex-grow,background-color,color] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] lg:basis-0 ${white} ${on ? "bg-[#ff8a4c] text-[#1b0d04]" : "border border-white/35 hover:bg-white/10"}`}><span className="flex items-start justify-between gap-2 text-lg font-medium leading-5 tracking-tight">{name}<Plus size={20} aria-hidden="true" className={`shrink-0 transition-transform duration-500 ${on ? "rotate-45" : ""}`} /></span><span className="leading-5">{on && <span className="lg:max-xl:hidden">{text}. </span>}<span className="tabular-nums">{length} m</span></span></button>; })}</div>
      <dl aria-live="polite" className="mt-10 grid gap-8 border-t border-white/30 pt-8 sm:grid-cols-3">{[["Metres long", metres, (value) => value.toFixed(1)], ["People each shift", people, Math.round], ["Months until the first vial", months, Math.round]].map(([label, value, format]) => <div key={label} className="flex flex-col-reverse justify-end"><dt className="mt-2 text-white/85">{label}</dt><dd className="text-7xl font-medium leading-none tracking-[-0.06em] lg:text-8xl"><Num value={value} format={format} /></dd></div>)}</dl></div></div></section>
  );
}

const RAD = Math.PI / 180;
const TILT = 18 * RAD;
/** A point on the globe seen from the front. z above zero is the side facing you. */
function spot(lat, lon, turn) {
  const [a, b] = [lat * RAD, (lon + turn) * RAD];
  const [x, y, z] = [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)];
  return [200 + 170 * x, 200 - 170 * (y * Math.cos(TILT) - z * Math.sin(TILT)), y * Math.sin(TILT) + z * Math.cos(TILT)];
}
const range = (from, to, step) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, order) => from + order * step);
const RINGS = [...range(-60, 60, 30).map((lat) => range(-180, 180, 6).map((lon) => [lat, lon])), ...range(-180, 150, 30).map((lon) => range(-90, 90, 6).map((lat) => [lat, lon]))];
function trace(points, turn, front) {
  let path = "";
  let pen = false;
  for (const [lat, lon] of points) {
    const [x, y, z] = spot(lat, lon, turn);
    const show = z >= 0 === front;
    if (show) path += `${pen ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    pen = show;
  }
  return path;
}

function Globe() {
  const [site, setSite] = useState(0);
  const [turn, setTurn] = useState(-SITES[0][2]);
  const drag = useRef(null);
  const now = useRef(turn);
  const run = useRef(null);
  const still = useReducedMotion();
  const spin = (value) => { now.current = value; setTurn(value); };
  useEffect(() => () => run.current?.stop(), []);
  const go = (order) => {
    setSite(order);
    // The short way round.
    const way = ((((-SITES[order][2] - now.current) % 360) + 540) % 360) - 180;
    run.current?.stop();
    run.current = animate(now.current, now.current + way, { duration: still ? 0 : 1.2, ease: EASE, onUpdate: spin });
  };
  return (
    <section id="sites" className={`${wrap} py-20 lg:py-28`}><div className="grid gap-3 lg:grid-cols-[1fr_1.4fr]"><div className={`flex flex-col justify-between gap-10 rounded-3xl p-6 sm:p-10 ${slate}`}><h2 className={h2}>Help in your time zone</h2><ul>{SITES.map(([name, , , text], order) => <li key={name} className="border-t border-white/30"><button type="button" aria-expanded={site === order} onClick={() => go(order)} className={`flex min-h-16 w-full cursor-pointer items-center justify-between text-left text-2xl font-medium tracking-[-0.03em] ${white}`}>{name}<span aria-hidden="true" className={`size-3 rounded-full transition-colors duration-500 ${site === order ? "bg-[#ff8a4c]" : "bg-white/35"}`} /></button><div className={`grid transition-[grid-template-rows] duration-500 ${site === order ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}><p className="overflow-hidden text-lg leading-7 text-white/85"><span className="block pb-5">{text}</span></p></div></li>)}</ul></div>
      <div className="grid place-items-center overflow-hidden rounded-3xl bg-[#9fb1b8] p-4"><svg viewBox="0 0 400 400" role="img" aria-label={`A globe turned to ${SITES[site][0]}`} onPointerDown={(event) => { run.current?.stop(); event.currentTarget.setPointerCapture(event.pointerId); drag.current = [event.clientX, now.current]; }} onPointerMove={(event) => drag.current && spin(drag.current[1] + (event.clientX - drag.current[0]) * 0.4)} onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)} className="w-full max-w-[40rem] cursor-grab touch-pan-y select-none active:cursor-grabbing"><circle cx="200" cy="200" r="170" fill="#b9c7cc" stroke="#263238" strokeWidth="1.5" /><g fill="none" stroke="#263238">{RINGS.map((points, order) => <path key={order} d={trace(points, turn, false)} strokeWidth="0.6" opacity="0.25" />)}{RINGS.map((points, order) => <path key={order} d={trace(points, turn, true)} strokeWidth="1" opacity="0.75" />)}</g>{SITES.map(([name, lat, lon], order) => { const [x, y, z] = spot(lat, lon, turn); return z > 0 && <g key={name} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>{site === order && <circle r="17" fill="none" stroke="#c2410c" strokeWidth="2" />}<circle r="8" fill="#c2410c" stroke="#fff" strokeWidth="2.5" />{site === order && <text y="-26" textAnchor="middle" fontSize="17" fontWeight="600" fill="#0e1517">{name}</text>}</g>; })}</svg></div></div></section>
  );
}

export default function Biotech() {
  const square = `inline-flex min-h-13 items-center gap-3 rounded-xl bg-primary pl-5 pr-2 font-medium text-primary-foreground ${press}`;
  return (
    <Site font={font} offset="6.5rem" light={["#c2410c", "#ffffff", "#dfe6e8", "#101a1e", "#46565d", "#cdd8db", "#f6f9f9", "#b4c2c7"]} dark={["#cb4710", "#ffffff", "#0f1619", "#eef3f4", "#aebdc3", "#2a373d", "#1b2529", "#41525a", "#ff8a4c"]}>
      <header className="sticky top-5 z-40 px-5"><div className={`mx-auto flex h-16 max-w-3xl items-center justify-between rounded-2xl border border-white/20 pl-5 pr-2 ${slate}`}><a href="#top" className={`flex items-center gap-2.5 rounded-lg text-xl font-medium tracking-tight ${white}`}><span aria-hidden="true" className="relative size-6">{[0, 60, 120].map((turn) => <span key={turn} style={{ rotate: `${turn}deg` }} className="absolute left-1/2 top-0 h-full w-[5px] -translate-x-1/2 rounded-full bg-current" />)}</span>Sterivane</a>
        <nav aria-label="Main" className="hidden items-center lg:flex">{LINKS.map(([label, href]) => <a key={href} href={href} className={`flex h-11 items-center rounded-lg px-3.5 text-[0.95rem] transition-colors hover:bg-white/15 ${white}`}>{label}</a>)}</nav>
        <div className="flex gap-1.5"><a href="#contact" className={`grid h-12 place-items-center rounded-xl bg-[#c2410c] px-4 font-medium text-white ${press} ${white}`}>Contact us</a><Pop label="Menu" side="top" size="auto" button="grid size-12 place-items-center rounded-xl bg-white/15 text-white lg:hidden" icon={<Grip size={20} aria-hidden="true" />} panel={`rounded-b-3xl ${slate}`}>{(go, close) => <div className="p-5"><div className="flex items-center justify-between"><p className="text-xl font-medium">Sterivane</p><button type="button" aria-label="Close menu" onClick={close} className={`grid size-12 cursor-pointer place-items-center rounded-xl bg-white/15 ${white}`}><X size={20} aria-hidden="true" /></button></div><nav aria-label="Menu" className="mt-5 grid grid-cols-2 gap-2">{LINKS.map(([label, href]) => <a key={href} href={href} onClick={go} className={`flex min-h-24 items-end rounded-2xl border border-white/30 p-4 text-lg font-medium ${white}`}>{label}</a>)}</nav></div>}</Pop></div></div></header>
      <main>
        <section className="-mt-16 p-3"><div className="grid gap-3 lg:h-[calc(100svh-1.5rem)] lg:max-h-[56rem] lg:min-h-[40rem] lg:grid-cols-[1fr_1.55fr]"><div className={`flex min-h-[32rem] flex-col justify-end gap-8 rounded-3xl p-6 pt-28 sm:p-9 sm:pt-32 ${slate}`}><h1 className="text-balance text-[clamp(2.7rem,4.6vw,5rem)] font-medium leading-[0.98] tracking-[-0.055em]">Robot lines that fill vials in a clean room</h1><a href="#line" className={`${square} w-fit bg-[#c2410c]! text-white! ${white}`}>Plan your line<span aria-hidden="true" className="grid size-9 place-items-center rounded-lg bg-white text-[#c2410c]"><ArrowUpRight size={18} /></span></a></div>
          <div className="relative min-h-96 overflow-hidden rounded-3xl bg-[#6b6b69]"><motion.img initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 1.8, ease: EASE }} src="/gallery/photos/bio-hero.webp" alt="Two engineers in white coats steering a robot arm" width={1800} height={1200} fetchPriority="high" className="absolute inset-0 size-full object-cover" /></div></div></section>
        <Arm />
        <Line />
        <Globe />
        <section className={`${wrap} pb-20 lg:pb-28`}><ul className="grid gap-3 md:grid-cols-3">{[["bio-hood", "A person in a white suit working at a glass hood", "We test with your own product"], ["bio-line", "A lab worker loading vials into a machine", "You watch it run for five days"], ["bio-tube", "A man in goggles holding a small tube", "Then your people take over"]].map(([photo, alt, text], order) => <Reveal as="li" key={photo} order={order}><Photo name={photo} alt={alt} className="h-80 rounded-3xl" /><h3 className="mt-4 text-2xl font-medium tracking-[-0.03em]">{text}</h3></Reveal>)}</ul></section>
        <section id="questions" className={`${wrap} pb-20 lg:pb-28`}><div className="grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-16"><Faq items={FAQ} item="rounded-2xl bg-card" /><div className="lg:order-none max-lg:order-first"><h2 className={h2}>What buyers ask us</h2></div></div></section>
        <section id="contact" className="px-3 pb-3"><div className="grid gap-3 lg:grid-cols-[1.3fr_1fr]"><div className="rounded-3xl bg-card p-6 sm:p-12"><h2 className={h2}>Tell us what you fill</h2><p className="mb-8 mt-4 text-lg leading-7 text-secondary">An engineer answers, not a sales desk.</p><Ask button="Send to an engineer" done="An engineer writes back within one working day." text="Which product, and how many vials a year?" /></div><div className="relative min-h-80 overflow-hidden rounded-3xl"><Photo name="bio-suit" alt="A man in a white suit, mask and goggles in a lab" className="absolute inset-0" /></div></div></section>
      </main>
      <footer className="px-3 pb-3"><div className={`rounded-3xl p-6 sm:p-10 ${slate}`}><ul className="grid gap-px overflow-hidden rounded-2xl bg-white/30 sm:grid-cols-2 lg:grid-cols-5">{SITES.map(([name]) => <li key={name} className="bg-[#263238] p-5"><b className="block text-xl font-medium">{name}</b><a href="tel:+410000000" className={`text-white/85 underline-offset-4 hover:underline ${white}`}>000 000 0000</a></li>)}</ul><div className="mt-8 flex flex-wrap items-center justify-between gap-6"><nav aria-label="Footer" className="flex flex-wrap gap-x-6">{LINKS.map(([label, href]) => <a key={href} href={href} className={`flex min-h-11 items-center underline-offset-4 hover:underline ${white}`}>{label}</a>)}</nav><a href="#top" className={`flex min-h-11 items-center gap-2 ${white}`}>To the top<ArrowRight size={17} className="-rotate-90" aria-hidden="true" /></a><p className="text-sm text-white/80">Sterivane. A sample site with sample figures.</p></div></div></footer>
    </Site>
  );
}
