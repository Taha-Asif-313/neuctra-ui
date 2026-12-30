"use client";

import { useRef, useState } from "react";
import { Gloock, Instrument_Sans } from "next/font/google";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { Slider } from "@neuctra/ui";
import { CakeSlice, CloudRain, Flower2, Heart, Lightbulb, MapPinned, Mic, Music, Presentation, Sun, Truck, UtensilsCrossed } from "lucide-react";
import { Ask, EASE, euro, Faq, focus, Go, Menu, NavLinks, Num, Photo, Picks, press, Reveal, Site, SPRING, wrap } from "./siteKit";

const body = Instrument_Sans({ subsets: ["latin"], display: "swap", preload: false });
const display = Gloock({ subsets: ["latin"], weight: "400", display: "swap", preload: false });
const LINKS = [["Occasions", "#occasions"], ["Plan a table", "#table"], ["The evening", "#evening"], ["Food", "#food"], ["Questions", "#questions"]];
const h2 = `${display.className} text-balance text-5xl leading-[0.98] tracking-[-0.02em] sm:text-7xl`;

const OCCASIONS = [["Weddings", "event-dusk", "White chairs and long tables under strings of bulbs at dusk", Heart, "From forty people in a garden to two hundred in a barn."], ["Company days", "map-table", "A large table with paper, pens and tools for a workshop", Presentation, "A talk, a walk and a dinner people stay for."], ["Birthdays", "event-lights", "A family at a white table between trees", CakeSlice, "Round numbers and all the ones between."], ["Concerts", "event-confetti", "Confetti falling over a crowd in front of a lit stage", Mic, "Sound, light, doors and the queue outside."]];
const SEASONS = { Spring: 1, Summer: 1.12, Autumn: 1, Winter: 0.88 };
const SHAPES = ["One long table", "Round tables", "Standing"];
const HOURS = [["17:00", "Chairs out", "The van leaves, the flowers arrive. You are still in the shower.", "event-long"], ["18:30", "First guests", "Someone takes the coats, someone hands out the first glass.", "event-dusk"], ["19:30", "Dinner", "Plates reach the last seat four minutes after the first.", "event-plate"], ["21:00", "Two speeches", "We tell your uncle when it is time to sit down.", "event-formal"], ["22:30", "Music", "Tables move to the side. The neighbours know since Tuesday.", "event-confetti"], ["01:00", "Lights off", "You go home. We stay until the grass looks like grass.", "event-night"]];
const FOOD = { Shared: ["event-bites", "Baskets of tomatoes, cucumber and bread on a white table", ["Tomatoes, peaches, basil", "Flat bread from the grill", "Slow lamb or whole celeriac", "Lemon cake, cut at the table"], 48], Served: ["event-plate", "A laid table with linen napkins and green leaves", ["Cold pea soup", "Trout with brown butter", "Beef cheek or stuffed onion", "Chocolate, salt, cream"], 72], Buffet: ["event-glass", "Two men finishing trays of salads and small dishes", ["Six salads", "Two warm dishes", "A cheese table", "Fruit and small cakes"], 39] };
const CARE = [[MapPinned, "The place", "We know barns, roofs and gardens you cannot find online."], [UtensilsCrossed, "Food and drink", "Three kitchens we trust. You taste before you choose."], [Flower2, "Flowers and tables", "Whatever grows that week, nothing flown in."], [Music, "Music", "A trio for dinner, someone louder for later."], [Lightbulb, "Light and sound", "Warm light. Microphones that work the first time."], [Truck, "Before and after", "Vans, power, toilets, permits, bins. The boring half."]];
const STEPS = [["A coffee", "You talk, we draw. Bring the guest list, even if it is a mess."], ["One page", "Place, food, music and one total. Not a folder."], ["A tasting", "Everyone who pays may eat."], ["The run sheet", "Every minute has a name next to it. You get a copy, then you may lose it."], ["The day", "One person from us stays beside you from the first chair to the last."]];
const FAQ = [["How early should we ask?", "Six months is comfortable, three is possible. We once did a wedding in nineteen days. Nobody slept, it was lovely."], ["Can we bring our own caterer or band?", "Yes. We put them on the run sheet and look after them like our own."], ["What does your work cost?", "Fifteen percent of the total, written on the first page. We do not take money from suppliers."], ["What if we have to move the day?", "Once is free up to sixty days before. After that we pass on what suppliers charge and nothing more."], ["Do you work outside the region?", "Up to three hours by van. Further if there is a good reason and a bed."]];

/** Bulbs on a string. Press one, or the switch, and the evening begins. */
function Bulbs({ lit, setLit }) {
  const points = Array.from({ length: 11 }, (_, index) => { const x = index / 10; return [x * 100, 16 + Math.abs(Math.sin(x * Math.PI * 2)) * 46]; });
  return (
    <div className="absolute inset-x-0 top-20 h-32 sm:h-40">
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full"><path d={`M${points.map((point) => point.join(" ")).join("L")}`} fill="none" stroke="#f7ead2" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" /></svg>
      {points.slice(1, -1).map(([x, y], index) => <button key={index} type="button" tabIndex={-1} aria-hidden="true" onClick={() => setLit(!lit)} style={{ left: `${x}%`, top: `${y}%` }} className={`absolute -ml-4 w-8 cursor-pointer ${index % 2 ? "max-sm:hidden" : ""}`}><svg viewBox="0 0 32 52" className="w-full"><path d="M12 0h8v12h-8z" fill="#3a2a18" /><motion.path d="M11 12h10c0 7 7 11 7 21a12 12 0 0 1-24 0c0-10 7-14 7-21Z" animate={{ fill: lit ? "#ffc53d" : "#e9dcc4", opacity: lit ? 1 : 0.55 }} transition={{ delay: index * 0.07, duration: 0.25 }} /></svg></button>)}
    </div>
  );
}

function Hero() {
  const [lit, setLit] = useState(true);
  return (
    <section className="p-3"><div className="relative flex min-h-[min(calc(100svh-1.5rem),62rem)] flex-col justify-end overflow-hidden rounded-[2.5rem] bg-[#1b1220] text-white">
      <picture><source media="(max-width: 640px)" srcSet="/gallery/photos/event-night-phone.webp" /><img src="/gallery/photos/event-night.webp" alt="An outdoor party at night, warm light under a wide old tree" width={1280} height={855} fetchPriority="high" className="absolute inset-0 size-full object-cover" /></picture>
      <motion.div aria-hidden="true" initial={false} animate={{ opacity: lit ? 0.58 : 0.86 }} transition={{ duration: 0.9 }} className="absolute inset-0 bg-[#1b1220]" />
      <header className="absolute inset-x-3 top-3 z-10 flex h-16 items-center justify-between rounded-full bg-background pl-6 pr-2 text-foreground"><a href="#top" className={`${display.className} rounded-full text-2xl ${focus}`}>Longtable</a><NavLinks links={LINKS} /><div className="flex items-center gap-1"><Go className="min-h-12 px-5 text-sm max-sm:hidden">Tell us the date</Go><Menu links={LINKS} action="Tell us the date" /></div></header>
      <Bulbs lit={lit} setLit={setLit} />
      <div className="relative p-6 pt-64 sm:p-12 sm:pt-72"><h1 className={`${display.className} max-w-5xl text-balance text-6xl leading-[0.92] tracking-[-0.025em] sm:text-8xl xl:text-9xl`}>Weddings and parties, planned for you</h1>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-6"><p className="max-w-md text-lg leading-8">We plan weddings, company days and birthdays, so that the people giving the party are also at the party.</p><div className="flex flex-wrap gap-3"><button type="button" aria-pressed={lit} onClick={() => setLit(!lit)} className={`flex min-h-13 cursor-pointer items-center gap-2 rounded-full bg-white px-6 font-semibold text-[#1b1220] ${press} focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white`}><Lightbulb size={19} aria-hidden="true" className={lit ? "fill-[#ffc53d]" : ""} />Lights {lit ? "on" : "off"}</button><Go>Tell us the date</Go></div></div></div>
    </div></section>
  );
}

/** Four tall panels. The open one takes the room. */
function Occasions() {
  const [open, setOpen] = useState(0);
  return (
    <section id="occasions" className={`${wrap} py-16 lg:py-24`}><Reveal><h2 className={`${h2} max-w-3xl`}>What are we celebrating?</h2></Reveal>
      <ul className="mt-10 flex flex-col gap-3 lg:h-[34rem] lg:flex-row">{OCCASIONS.map(([name, photo, alt, Icon, text], index) => {
        const on = open === index;
        return (
          <li key={name} className={`min-h-0 transition-[flex-grow,height] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${on ? "h-96 lg:grow-[5]" : "h-20 lg:grow"} lg:h-auto lg:basis-0`}>
            <button type="button" aria-expanded={on} onClick={() => setOpen(index)} onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(index)} className={`relative block size-full cursor-pointer overflow-hidden rounded-[2rem] text-left ${focus}`}>
              <img src={`/gallery/photos/${photo}.webp`} alt={alt} width={1280} height={853} loading="lazy" className="absolute inset-0 size-full object-cover" />
              <span className={`absolute flex items-center gap-3 rounded-[1.5rem] bg-background p-3 text-foreground ${on ? "inset-x-3 bottom-3 sm:p-5" : "left-3 top-1/2 -translate-y-1/2 lg:bottom-3 lg:left-1/2 lg:top-auto lg:-translate-x-1/2 lg:translate-y-0"}`}><span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><Icon size={19} /></span><span className={on ? "" : "lg:sr-only"}><b className={`${display.className} block text-2xl font-normal leading-tight`}>{name}</b>{on && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="block text-secondary">{text}</motion.span>}</span></span>
            </button>
          </li>
        );
      })}</ul>
    </section>
  );
}

/** Seats as dots, drawn for the number of guests and the kind of table. */
function Seats({ guests, shape }) {
  const shown = Math.min(guests, 160);
  let tables;
  let seat;
  if (shape === "One long table") {
    const side = Math.ceil(shown / 2);
    const rows = Math.ceil(side / 28);
    const long = Math.ceil(side / rows);
    const gap = Math.min(30, 546 / long);
    const row = (index) => 170 + (index - (rows - 1) / 2) * 100;
    tables = Array.from({ length: rows }, (_, index) => ({ x: 300 - (long * gap) / 2, y: row(index) - 14, width: long * gap, height: 28, rx: 14 }));
    seat = (index) => [300 + ((Math.floor(index / 2) % long) - (long - 1) / 2) * gap, row(Math.floor(index / 2 / long)) + (index % 2 ? 27 : -27)];
  } else if (shape === "Round tables") {
    const all = Math.ceil(shown / 10);
    const columns = Math.min(6, Math.ceil(Math.sqrt(all * 1.8)));
    const lines = Math.ceil(all / columns);
    const gap = Math.min(96, 320 / lines);
    const middle = (table) => { const line = Math.floor(table / columns); return [300 + ((table % columns) - (Math.min(columns, all - line * columns) - 1) / 2) * 96, 170 + (line - (lines - 1) / 2) * gap]; };
    tables = Array.from({ length: all }, (_, table) => { const [x, y] = middle(table); const r = gap * 0.23; return { x: x - r, y: y - r, width: r * 2, height: r * 2, rx: r }; });
    seat = (index) => { const [x, y] = middle(Math.floor(index / 10)); const angle = ((index % 10) / 10) * Math.PI * 2; return [x + Math.cos(angle) * gap * 0.38, y + Math.sin(angle) * gap * 0.38]; };
  } else {
    tables = [];
    seat = (index) => { const radius = 13 * Math.sqrt(index + 0.5); return [300 + Math.cos(index * 2.399963) * radius * 1.65, 170 + Math.sin(index * 2.399963) * radius * 0.92]; };
  }
  return (
    <svg role="img" aria-label={`${guests} guests, ${shape.toLowerCase()}`} viewBox="0 0 600 340" className="w-full">
      {tables.map((table, index) => <motion.rect key={`${shape}${index}`} initial={{ ...table, opacity: 0 }} animate={{ ...table, opacity: 1 }} transition={{ type: "spring", stiffness: 120, damping: 18 }} className="fill-border" />)}
      {Array.from({ length: shown }, (_, index) => { const [cx, cy] = seat(index); return <motion.circle key={index} r="6" initial={{ cx: 300, cy: 170, opacity: 0 }} animate={{ cx, cy, opacity: 1 }} transition={{ type: "spring", stiffness: 120, damping: 18, delay: (index % 40) * 0.004 }} className="fill-primary" />; })}
    </svg>
  );
}

function Planner() {
  const [guests, setGuests] = useState(60);
  const [shape, setShape] = useState(SHAPES[0]);
  const [season, setSeason] = useState("Summer");
  const cost = Math.round((2400 + guests * (shape === "Standing" ? 82 : 118) * SEASONS[season]) / 100) * 100;
  const length = Math.ceil(guests / 2) * 0.6;
  const note = shape === "One long table" ? `${length.toFixed(0)} metres of table${guests > 56 ? `, in ${Math.ceil(Math.min(guests, 160) / 56)} rows` : ""}` : shape === "Round tables" ? `${Math.ceil(guests / 10)} tables of ten` : `${Math.ceil(guests / 12)} high tables`;
  return (
    <section id="table" className="px-3"><div className="rounded-[2.5rem] bg-primary/10 py-16 lg:py-24"><div className={`${wrap} grid gap-8 lg:grid-cols-[1fr_1.35fr] lg:gap-14`}>
      <Reveal><h2 className={h2}>How long is your table?</h2><p className="mt-4 max-w-md leading-7 text-secondary">Move the guests around. The amount is a careful guess for place, food, drinks, music and us.</p>
        <div className="mt-8 space-y-7"><Slider label="Guests" min={10} max={200} step={2} value={guests} onChange={setGuests} showValue /><div><h3 className="mb-3 font-semibold">Seating</h3><Picks label="Seating" value={shape} onChange={setShape} options={SHAPES} /></div><div><h3 className="mb-3 font-semibold">Season</h3><Picks label="Season" value={season} onChange={setSeason} options={Object.keys(SEASONS)} /></div></div></Reveal>
      <Reveal from="grow" className="flex flex-col justify-between rounded-[2rem] bg-card p-5 sm:p-8"><Seats guests={guests} shape={shape} /><div className="mt-5 flex flex-wrap items-end justify-between gap-4"><div><p className="text-secondary">{note}{guests > 160 && ", 160 seats drawn"}</p><p className={`${display.className} text-6xl tracking-tight sm:text-7xl`}><Num value={cost} format={(value) => euro(Math.round(value / 100) * 100)} /></p><p className="text-secondary">about {euro(Math.round(cost / guests))} a guest</p></div><Go>Send us this plan</Go></div></Reveal>
    </div></div></section>
  );
}

/** The evening moves sideways while you scroll down. */
function Evening() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-66%"]);
  return (
    <section id="evening" ref={ref} className="relative motion-safe:lg:h-[300vh]"><div className="flex flex-col justify-center overflow-hidden py-16 motion-safe:lg:sticky motion-safe:lg:top-0 motion-safe:lg:h-screen lg:py-0">
      <div className={`${wrap} mb-8 flex flex-wrap items-end justify-between gap-4`}><h2 className={h2}>One evening, hour by hour</h2><svg aria-hidden="true" viewBox="0 0 300 12" className="h-3 w-56 max-lg:hidden"><path d="M6 6H294" stroke="currentColor" strokeWidth="6" strokeLinecap="round" opacity="0.15" /><motion.path d="M6 6H294" strokeWidth="6" strokeLinecap="round" style={{ pathLength: scrollYProgress }} className="stroke-primary" /></svg></div>
      <div tabIndex={0} role="region" aria-label="The evening" className={`max-lg:overflow-x-auto motion-reduce:overflow-x-auto ${focus}`}>
        <motion.ol style={{ "--x": x }} className="flex w-max gap-4 px-4 sm:px-6 motion-safe:lg:translate-x-(--x)">{HOURS.map(([time, name, text, photo]) => <li key={time} className="grid w-[80vw] max-w-[34rem] shrink-0 overflow-hidden rounded-[2rem] bg-card sm:grid-cols-[1.1fr_1fr] lg:h-[24rem]"><Photo name={photo} className="h-56 sm:h-full" /><div className="flex flex-col justify-between gap-6 p-6"><p className={`${display.className} text-5xl tabular-nums text-primary`}>{time}</p><div><h3 className={`${display.className} text-3xl`}>{name}</h3><p className="mt-2 leading-7 text-secondary">{text}</p></div></div></li>)}</motion.ol>
      </div>
    </div></section>
  );
}

function Food() {
  const [kind, setKind] = useState("Shared");
  const [photo, alt, dishes, price] = FOOD[kind];
  return (
    <section id="food" className={`${wrap} grid items-center gap-8 py-16 lg:grid-cols-2 lg:gap-16 lg:py-24`}>
      <Reveal from="open" className="relative h-80 overflow-hidden rounded-[2rem] sm:h-[34rem]"><AnimatePresence initial={false}><motion.img key={photo} src={`/gallery/photos/${photo}.webp`} alt={alt} width={1280} height={853} loading="lazy" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "-30%" }} transition={{ duration: 0.7, ease: EASE }} className="absolute inset-0 size-full object-cover" /></AnimatePresence></Reveal>
      <div><Reveal><h2 className={h2}>Food first, then the rest</h2></Reveal><Picks className="mt-7" label="Way of eating" value={kind} onChange={setKind} options={Object.keys(FOOD)} />
        <ol key={kind} className="mt-7 space-y-1">{dishes.map((dish, order) => <motion.li key={dish} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: order * 0.08, ease: EASE, duration: 0.45 }} className={`${display.className} py-1 text-3xl leading-tight sm:text-4xl`}>{dish}</motion.li>)}</ol>
        <p className="mt-6 inline-block rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground"><Num value={price} format={euro} /> a guest, drinks not included</p></div>
    </section>
  );
}

function Care() {
  return (
    <section className="px-3"><div className="rounded-[2.5rem] bg-[#1b1220] py-16 text-white lg:py-24"><div className={wrap}><Reveal><h2 className={`${h2} max-w-3xl`}>Six things you can stop thinking about</h2></Reveal>
      <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{CARE.map(([Icon, name, text], order) => <Reveal as="li" key={name} order={order % 3} className="group rounded-[2rem] bg-white/10 p-6 transition-colors duration-500 hover:bg-white hover:text-[#1b1220] sm:p-8"><Icon size={34} strokeWidth={1.5} aria-hidden="true" className="transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 motion-reduce:transform-none" /><h3 className={`${display.className} mt-10 text-3xl`}>{name}</h3><p className="mt-2 leading-7">{text}</p></Reveal>)}</ul></div></div></section>
  );
}

/** Rain or sun: the same evening, two plans. */
function Weather() {
  const [rain, setRain] = useState(false);
  const lines = rain ? ["The tent goes up at noon, not at five", "Forty umbrellas by the car park", "Straw on the path, towels at the door", "The band moves inside and gets louder"] : ["Tables under the trees", "Water and hats for the first hour", "Shade over the kitchen", "Blankets out when the sun is gone"];
  return (
    <section className={`${wrap} py-16 lg:py-24`}><div className={`grid gap-8 rounded-[2.5rem] p-6 transition-colors duration-700 sm:p-12 lg:grid-cols-2 ${rain ? "bg-[#2c4a63] text-white" : "bg-[#ffd36b] text-[#2a1b05]"}`}>
      <div className="flex flex-col justify-between gap-8"><div><h2 className={h2}>And if it rains?</h2><p className="mt-4 max-w-md text-lg leading-8">Every plan has two pages. We decide together at eight in the morning.</p></div><button type="button" role="switch" aria-checked={rain} aria-label="Rain" onClick={() => setRain(!rain)} className={`relative h-20 w-40 cursor-pointer rounded-full p-2 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-current ${rain ? "bg-white/20" : "bg-[#2a1b05]/15"}`}><motion.span aria-hidden="true" initial={false} animate={{ x: rain ? 80 : 0, rotate: rain ? 0 : -90 }} transition={SPRING} className="grid size-16 place-items-center rounded-full bg-white text-[#2a1b05]">{rain ? <CloudRain size={30} /> : <Sun size={30} />}</motion.span></button></div>
      <ul aria-live="polite" className="space-y-3">{lines.map((line, order) => <motion.li key={line} initial={{ opacity: 0, y: -24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: order * 0.09, duration: 0.45, ease: EASE }} className={`rounded-3xl p-5 text-lg font-semibold ${rain ? "bg-white/15" : "bg-white/60"}`}>{line}</motion.li>)}</ul>
    </div></section>
  );
}

function Steps() {
  return (
    <section className={`${wrap} grid gap-10 pb-16 lg:grid-cols-[1fr_1.3fr] lg:pb-24`}><div><Reveal className="lg:sticky lg:top-10"><h2 className={h2}>From the first coffee to the last chair</h2><Photo name="event-long" tall alt="A long wooden table outside, laid with dark plates and flowers" className="mt-8 h-80 rounded-[2rem]" /></Reveal></div>
      <ol className="space-y-3">{STEPS.map(([name, text], index) => <Reveal as="li" key={name} className="flex gap-5 rounded-[2rem] bg-card p-6 sm:p-8"><span aria-hidden="true" className={`${display.className} text-5xl leading-none text-primary`}>{index + 1}</span><div className="min-h-24"><h3 className={`${display.className} text-3xl`}>{name}</h3><p className="mt-2 max-w-md text-lg leading-8 text-secondary">{text}</p></div></Reveal>)}</ol></section>
  );
}

function Gallery() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const one = useTransform(scrollYProgress, [0, 1], [90, -90]);
  const two = useTransform(scrollYProgress, [0, 1], [-60, 60]);
  return (
    <section ref={ref} aria-label="Photos from past evenings" className="grid grid-cols-2 gap-3 px-3 lg:grid-cols-4">{[["event-formal", "Candles on a long dark table", true, one], ["event-plate", "Linen napkins on white plates", false, two], ["event-confetti", "Confetti over a crowd", true, one], ["event-glass", "Cooks finishing salads", false, two]].map(([name, alt, tall, y]) => <motion.div key={name} style={{ y }} className="motion-reduce:transform-none!"><Photo name={name} alt={alt} tall={tall} className="h-72 rounded-[2rem] sm:h-[28rem]" /></motion.div>)}</section>
  );
}

export default function Events() {
  const [kind, setKind] = useState("Wedding");
  return (
    <Site font={body} light={["#6b2145", "#ffffff", "#fbf5ef", "#26131d", "#69535d", "#f2e6dd", "#ffffff", "#e6d4cb"]} dark={["#c44181", "#ffffff", "#140b10", "#f9edf2", "#cbb2bd", "#2a1a22", "#1f1218", "#432b36", "#f2a3c4"]}>
      <main>
        <Hero />
        <section className={`${wrap} py-20 lg:py-32`}><Reveal><p className={`${display.className} max-w-5xl text-balance text-4xl leading-[1.1] sm:text-6xl`}>Most hosts miss their own party. They look for the ice, the extension lead and Aunt Vera. That is our job now.</p></Reveal></section>
        <Occasions />
        <Planner />
        <Evening />
        <Care />
        <Food />
        <Gallery />
        <Weather />
        <Steps />
        <section id="questions" className="px-3"><div className="rounded-[2.5rem] bg-muted py-16 lg:py-24"><div className={`${wrap} max-w-4xl`}><Reveal><h2 className={`${h2} mb-10 text-center`}>Before you ask your mother</h2></Reveal><Faq items={FAQ} /></div></div></section>
        <section id="contact" className={`${wrap} grid gap-10 py-16 lg:grid-cols-2 lg:gap-16 lg:py-24`}><div><Reveal><h2 className={h2}>Tell us the date</h2><p className="mt-4 max-w-md text-lg leading-8 text-secondary">A guess is fine. We answer within two days and tell you honestly if we are the right people.</p></Reveal><Photo name="event-lights" tall alt="Friends eating under orange trees" className="mt-8 h-80 rounded-[2rem] lg:h-[26rem]" /></div>
          <div className="rounded-[2.5rem] bg-card p-6 sm:p-10"><Ask button="Send it over" done={`We are already curious about your ${kind.toLowerCase()} and will write within two days.`} text="Date, place, number of people, wishes" extra={<div className="sm:col-span-2"><p className="mb-2 text-sm font-medium">What is it?</p><Picks label="Occasion" value={kind} onChange={setKind} options={["Wedding", "Company day", "Birthday", "Concert"]} off="bg-muted text-foreground" /></div>} /></div></section>
      </main>
      <footer className="p-3 pt-0"><div className="relative overflow-hidden rounded-[2.5rem] bg-primary p-6 text-primary-foreground sm:p-12"><div className="flex flex-wrap items-start justify-between gap-10"><p className={`${display.className} max-w-md text-4xl leading-tight sm:text-5xl`}>See you at the table.</p><nav aria-label="Footer" className="grid gap-1">{LINKS.map(([label, href]) => <a key={href} href={href} className="flex min-h-9 items-center font-semibold underline-offset-4 hover:underline">{label}</a>)}</nav><address className="not-italic leading-8">Old Dairy, Mill Lane 4<br /><a href="mailto:hello@longtable.example" className="font-semibold underline underline-offset-4">hello@longtable.example</a><br />A sample site with sample prices</address></div>
        {/* The long table itself, with everyone at it. */}
        <svg aria-hidden="true" viewBox="0 0 1200 120" className="mt-14 w-full"><rect x="20" y="44" width="1160" height="32" rx="16" fill="currentColor" />{Array.from({ length: 24 }, (_, seat) => [22, 98].map((y) => <motion.circle key={`${seat}${y}`} cx={50 + seat * 48} cy={y} r="13" fill="currentColor" initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ ...SPRING, delay: seat * 0.03 }} />))}</svg></div></footer>
    </Site>
  );
}
