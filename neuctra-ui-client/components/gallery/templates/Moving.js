"use client";

import { useState } from "react";
import { Urbanist } from "next/font/google";
import { AnimatePresence, motion } from "framer-motion";
import { Slider } from "@neuctra/ui";
import { ArrowRight, Check, Minus, Phone, Plus, X } from "lucide-react";
import { Ask, EASE, euro, Faq, focus, Go, Menu, NavLinks, Num, Photo, Picks, press, Reveal, Site, SPRING, Swap, wrap } from "./siteKit";

const font = Urbanist({ subsets: ["latin"], display: "swap", preload: false });
const LINKS = [["Load the van", "#load"], ["The day", "#day"], ["Eight weeks", "#weeks"], ["Packing", "#packing"], ["Storage", "#storage"]];
const h2 = "text-balance text-5xl font-semibold leading-[0.98] tracking-[-0.045em] sm:text-7xl";

// Each thing: photo, cubic metres.
const THINGS = { Sofa: ["thing-sofa", 2.2], Bed: ["thing-bed", 1.8], Armchair: ["thing-chair", 0.9], Fridge: ["thing-fridge", 1], Washer: ["thing-washer", 0.6], Piano: ["thing-piano", 1.6], Television: ["thing-tv", 0.3], Bicycle: ["thing-bike", 0.7], Lamp: ["thing-lamp", 0.2], "Ten boxes": ["thing-boxes", 0.9] };
const HOMES = {
  "1 room": { Bed: 1, Armchair: 1, Lamp: 1, "Ten boxes": 2 },
  "2 rooms": { Sofa: 1, Bed: 1, Washer: 1, Television: 1, Lamp: 2, "Ten boxes": 3 },
  "3 rooms": { Sofa: 1, Bed: 2, Armchair: 2, Fridge: 1, Washer: 1, Television: 1, Bicycle: 2, Lamp: 2, "Ten boxes": 5 },
  "A house": { Sofa: 2, Bed: 3, Armchair: 3, Fridge: 1, Washer: 1, Piano: 1, Television: 2, Bicycle: 4, Lamp: 4, "Ten boxes": 9 },
};
const VANS = [[8, "Small van", 2, 290], [16, "Big van", 2, 420], [26, "Truck", 3, 690], [Infinity, "Truck, twice", 4, 1180]];
const DAY = [
  ["08:00", "We ring", "Coffee is nice, not necessary.", "move-drive", "A driver stepping out of a white van"],
  ["09:00", "The sofa goes first", "Heavy things while we are fresh.", "move-sofa", "Two movers lifting a green velvet sofa"],
  ["10:30", "Down the stairs", "Covers on the walls, corners and floors.", "move-stairs", "A man carrying a taped box down a staircase"],
  ["12:30", "Doors shut", "You ride along or go ahead with the keys.", "move-load", "Two men lifting boxes into the back of a van"],
  ["17:00", "Your bed stands", "We go when you can sleep there.", "move-made", "A made bed with white linen in a calm room"],
];
const WEEKS = [
  [8, "Tell us the date", "The last days of a month go first.", "move-talk"],
  [7, "Sell and give away", "If you did not touch it last year, it does not need a van.", "move-chair"],
  [6, "Tell the landlord", "And ask for a time to hand over the keys.", "move-keys"],
  [5, "Fold the boxes", "We bring them for free. Forty for two rooms is a good guess.", "move-flat"],
  [4, "New address", "Bank, doctor, insurance, internet. Internet first.", "laptop-hands"],
  [3, "Pack the cellar", "And everything you only use at Christmas.", "move-stuff"],
  [2, "Keep the street free", "We put up the parking signs. You tell the neighbours.", "move-vest"],
  [1, "Pack the kitchen", "Keep two plates, two forks and the coffee maker.", "move-wrap"],
  [0, "Moving day", "Have breakfast, open the doors, point at things.", "move-van"],
];
const PACK = [["Books", "Small boxes only. Twenty kilos is enough for every back.", "pack-books", "A stack of books going into an open box"], ["Plates", "Upright, never flat. Brown paper between each one.", "pack-plates", "Dishes wrapped in brown paper inside a box"], ["Glasses", "Bubble wrap all round, and nothing heavy on top.", "pack-glass", "Hands packing glasses in bubble wrap"]];
// Storage: square metres, price, what fits, how much of the photo is cut off on the left.
const STORE = { Cupboard: [2, 29, "A few boxes and the skis", 82], Room: [8, 79, "One room, or everything you own at 24", 52], Garage: [18, 139, "A whole flat with the sofa standing up", 0] };
const FAQ = [["Is the price fixed?", "Yes. If it takes longer than we thought, that is our problem. Only a second piano changes it."], ["Do you take beds and wardrobes apart?", "And we put them together again. The screws travel in a bag taped to the frame."], ["What if it rains?", "Covers for sofas and mattresses are always in the van. Boxes run fast."], ["What if something breaks?", "We tell you on the spot, write it down together and our insurance pays what it costs new."], ["Can I ride along in the van?", "There is one free seat. You choose the music, within reason."]];

function quote(items, floors) {
  const list = Object.entries(items).flatMap(([name, count]) => Array.from({ length: count }, (_, index) => [name, index]));
  const size = Math.round(list.reduce((sum, [name]) => sum + THINGS[name][1], 0) * 10) / 10;
  const [, van, people, base] = VANS.find(([most]) => size <= most);
  return { list, size, van, people, price: size ? Math.round((base + size * 14 + floors * size * 3.5) / 10) * 10 : 0 };
}

/** The price is written on the side of the van, and everything you load shows up beside the open door. */
function Load({ items, setItems, floors, setFloors }) {
  const { list, size, van, people, price } = quote(items, floors);
  const change = (name, by) => setItems({ ...items, [name]: Math.max(0, (items[name] ?? 0) + by) });
  const shown = list.slice(0, 19);
  return (
    <section id="load" className="px-4 py-16 sm:px-6 lg:py-24"><div className="mx-auto max-w-[77rem]"><Reveal className="flex flex-wrap items-end justify-between gap-6"><h2 className={h2}>Load the van</h2><p className="max-w-sm text-lg leading-7 text-secondary">Press what you own. The price on the door is the price you pay.</p></Reveal></div>
      <Reveal from="open" className="relative mx-auto mt-10 h-[27rem] max-w-[77rem] overflow-hidden rounded-[2.5rem] bg-[#e6e6e4] text-[#10201a] lg:h-[31rem]">
        <img src="/gallery/photos/move-door.webp" alt="The side of a white van with its door open and boxes inside" width={1700} height={1133} loading="lazy" className="absolute inset-0 size-full object-cover object-[16%_35%] sm:object-[0%_35%]" />
        <div className="absolute inset-y-0 left-0 flex w-[62%] flex-col justify-between p-5 sm:w-[46%] sm:p-9"><div aria-live="polite"><p className="text-[clamp(3.75rem,9vw,9.5rem)] font-semibold leading-[0.85] tracking-[-0.06em]"><Num value={price} format={euro} /></p><p className="mt-3 font-semibold sm:text-lg">{size ? `${van}, ${people} people, ${size.toFixed(1)}\u00a0m³` : "The van is empty"}</p></div>
          <ul aria-hidden="true" className="flex flex-wrap content-end gap-1.5 sm:w-4/5"><AnimatePresence>{shown.map(([name, index]) => <motion.li layout key={name + index} initial={{ opacity: 0, scale: 0.2, y: 120 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.2 }} transition={SPRING} className="size-9 overflow-hidden rounded-xl sm:size-12 xl:size-14"><img src={`/gallery/photos/${THINGS[name][0]}.webp`} alt="" width={440} height={440} className="size-full object-cover" /></motion.li>)}</AnimatePresence>{list.length > shown.length && <li className="grid size-9 place-items-center rounded-xl bg-[#10201a] text-sm font-bold text-white sm:size-12 xl:size-14">+{list.length - shown.length}</li>}</ul></div>
      </Reveal>
      <div className="mx-auto mt-3 max-w-[77rem]"><ul className="grid grid-cols-2 gap-3 min-[420px]:grid-cols-3 sm:grid-cols-5 xl:grid-cols-10">{Object.entries(THINGS).map(([name, [photo]]) => {
        const count = items[name] ?? 0;
        return <li key={name} className="relative"><button type="button" aria-label={`Add ${name.toLowerCase()}, ${count} in the van`} disabled={count >= 12} onClick={() => change(name, 1)} className={`group block w-full cursor-pointer rounded-3xl text-left ${press} ${focus}`}><span className={`relative block aspect-square overflow-hidden rounded-3xl bg-muted ring-inset transition-shadow duration-300 after:absolute after:inset-0 after:rounded-3xl after:transition-shadow after:duration-300 ${count ? "after:shadow-[inset_0_0_0_4px_var(--primary)]" : ""}`}><img src={`/gallery/photos/${photo}.webp`} alt="" width={440} height={440} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-110 motion-reduce:transform-none" />{!count && <span aria-hidden="true" className="absolute bottom-2 right-2 grid size-9 place-items-center rounded-full bg-background"><Plus size={18} /></span>}</span><span className="block px-1 pt-2 font-semibold">{name}</span></button>
          {count > 0 && <span className="absolute right-2 top-2 flex items-center rounded-full bg-background p-1"><button type="button" aria-label={`Remove one ${name.toLowerCase()}`} onClick={() => change(name, -1)} className={`grid size-8 cursor-pointer place-items-center rounded-full bg-muted ${focus}`}><Minus size={15} aria-hidden="true" /></button><motion.b key={count} initial={{ scale: 1.5 }} animate={{ scale: 1 }} className="min-w-7 text-center tabular-nums">{count}</motion.b></span>}</li>;
      })}</ul>
        <div className="mt-8 grid items-end gap-6 px-1 sm:grid-cols-[1fr_auto] sm:gap-12"><Slider label="Floors without a lift, both homes" min={0} max={10} value={floors} onChange={setFloors} showValue size="lg" /><Go>Keep this price <ArrowRight size={18} aria-hidden="true" /></Go></div></div>
    </section>
  );
}

/** One move from morning to evening. The photo follows the hour you are reading. */
function Day() {
  const [now, setNow] = useState(0);
  const [time, , , photo, alt] = DAY[now];
  return (
    <section id="day" className="bg-card py-16 lg:py-24"><div className={`${wrap}`}><Reveal><h2 className={`${h2} max-w-4xl`}>From this door to that door</h2></Reveal>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-20"><div className="max-lg:hidden"><div className="sticky top-28 h-[calc(100svh-9rem)] max-h-[46rem]"><Swap name={photo} alt={alt} className="h-full rounded-[2.5rem]" /><p aria-hidden="true" className="absolute bottom-5 left-5 overflow-hidden rounded-full bg-background px-7 py-3 text-5xl font-semibold tracking-[-0.05em] tabular-nums"><motion.span key={time} initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="block">{time}</motion.span></p></div></div>
        <ol className="max-lg:space-y-10">{DAY.map(([hour, name, text, small, words], index) => <motion.li key={hour} onViewportEnter={() => setNow(index)} viewport={{ margin: "-50% 0px -50% 0px" }} className="flex flex-col justify-center lg:min-h-[min(54svh,28rem)]"><Photo name={small} alt={words} className="mb-5 h-72 rounded-[2rem] sm:h-96 lg:hidden" /><div className={`transition-opacity duration-500 ${now === index ? "" : "lg:opacity-35"}`}><p className="text-xl font-semibold tabular-nums text-primary">{hour}</p><h3 className="mt-1 text-4xl font-semibold leading-none tracking-[-0.04em] sm:text-6xl">{name}</h3><p className="mt-4 max-w-md text-lg leading-7 text-secondary sm:text-xl">{text}</p></div></motion.li>)}</ol></div></div></section>
  );
}

/** Nine photos in a row, one of them open. */
function Weeks() {
  const [left, setLeft] = useState(5);
  return (
    <section id="weeks" className="px-4 py-16 sm:px-6 lg:py-24"><div className="mx-auto max-w-[77rem]"><Reveal className="flex flex-wrap items-end justify-between gap-6"><h2 className={h2}>Eight weeks to go</h2><p className="max-w-sm text-lg leading-7 text-secondary">One small thing a week, and moving day is just a day.</p></Reveal></div>
      <ol className="mx-auto mt-10 flex max-w-[77rem] flex-col gap-2 lg:h-[34rem] lg:flex-row">{WEEKS.map(([week, name, text, photo]) => {
        const on = left === week;
        return <li key={week} className={`relative min-h-0 min-w-0 overflow-hidden rounded-[1.75rem] bg-muted transition-[flex-grow,height] duration-700 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none max-lg:flex-none lg:h-auto lg:basis-0 ${on ? "h-96 lg:grow-[8]" : "h-16 lg:grow"}`}>
          <img src={`/gallery/photos/${photo}.webp`} alt="" width={1280} height={853} loading="lazy" className="absolute left-1/2 top-1/2 h-96 w-full max-w-none -translate-x-1/2 -translate-y-1/2 object-cover lg:h-full lg:w-[46rem]" />
          <button type="button" aria-expanded={on} aria-label={week ? `${week} weeks left: ${name}` : `Moving day: ${name}`} onClick={() => setLeft(week)} className="absolute inset-0 cursor-pointer rounded-[1.75rem] focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-primary"><span className={`absolute left-3 top-2.5 grid place-items-center rounded-full font-semibold tabular-nums transition-all duration-500 lg:top-3 ${on ? "size-20 bg-primary text-5xl text-primary-foreground lg:size-28 lg:text-7xl" : "size-11 bg-background text-xl"}`}>{week}</span></button>
          <div aria-hidden={!on} className={`pointer-events-none absolute inset-x-3 bottom-3 rounded-[1.25rem] bg-background p-5 transition-[opacity,translate] duration-500 lg:right-auto lg:w-[24rem] lg:p-6 ${on ? "delay-200" : "translate-y-6 opacity-0"}`}><h3 className="text-3xl font-semibold tracking-[-0.035em]">{name}</h3><p className="mt-1.5 leading-6 text-secondary">{text}</p></div></li>;
      })}</ol></section>
  );
}

/** A taped lid that parts in the middle, like the real one. */
function Packing() {
  const [open, setOpen] = useState([0]);
  return (
    <section id="packing" className="px-4 sm:px-6"><div className="mx-auto max-w-[77rem] rounded-[2.5rem] bg-primary px-4 py-14 text-primary-foreground sm:px-10 lg:py-20"><Reveal className="flex flex-wrap items-end justify-between gap-6"><h2 className={h2}>Open a box</h2><p className="max-w-sm text-lg leading-7">Three things that break in other people&apos;s moves.</p></Reveal>
      <ul className="mt-10 grid gap-4 lg:grid-cols-3">{PACK.map(([name, text, photo, alt], index) => {
        const on = open.includes(index);
        return <Reveal as="li" key={name} order={index}><button type="button" aria-expanded={on} onClick={() => setOpen(on ? open.filter((item) => item !== index) : [...open, index])} className="relative block h-[25rem] w-full cursor-pointer overflow-hidden rounded-[2rem] bg-background text-left text-foreground focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-primary-foreground sm:h-[28rem]">
          <img src={`/gallery/photos/${photo}.webp`} alt={on ? alt : ""} width={1000} height={700} loading="lazy" className={`absolute inset-0 size-full object-cover transition-transform duration-1000 ease-out motion-reduce:transform-none ${on ? "" : "scale-125"}`} />
          <span className={`absolute inset-x-3 bottom-3 rounded-[1.25rem] bg-background p-5 pr-16 transition-[opacity,translate] duration-500 ${on ? "delay-300" : "translate-y-8 opacity-0"}`}><span className="block font-medium leading-6">{text}</span></span>
          {["origin-left [clip-path:inset(0_50%_0_0)]", "origin-right [clip-path:inset(0_0_0_50%)]"].map((half, side) => <motion.span key={half} aria-hidden="true" initial={false} animate={{ x: on ? (side ? "52%" : "-52%") : 0, rotate: on ? (side ? 7 : -7) : 0 }} transition={{ duration: 0.9, ease: EASE }} className={`absolute inset-0 ${half}`}><img src="/gallery/photos/pack-lid.webp" alt="" width={857} height={726} loading="lazy" className="size-full object-cover" /></motion.span>)}
          <span className="absolute left-4 top-4 rounded-full bg-background px-5 py-2 text-2xl font-semibold tracking-tight">{name}</span><span aria-hidden="true" className="absolute bottom-6 right-6 grid size-11 place-items-center rounded-full bg-primary text-primary-foreground"><motion.span animate={{ rotate: on ? 135 : 0 }} transition={SPRING}><Plus size={20} /></motion.span></span>
        </button></Reveal>;
      })}</ul></div></section>
  );
}

function Storage() {
  const [size, setSize] = useState("Room");
  const [metres, price, text, cut] = STORE[size];
  return (
    <section id="storage" className="px-4 py-16 sm:px-6 lg:py-24"><div className={`mx-auto max-w-[77rem] grid items-center gap-10 lg:grid-cols-[1fr_1.5fr]`}><div><Reveal><h2 className={h2}>The new flat is not ready?</h2></Reveal><p className="mt-5 max-w-md text-lg leading-7 text-secondary">Leave your things with us. Pay by the month, stop by the day.</p><Picks className="mt-8" label="Storage size" value={size} onChange={setSize} options={Object.keys(STORE)} off="bg-muted text-foreground" /><p className="mt-8 text-7xl font-semibold tracking-[-0.055em]"><Num value={price} format={euro} /><span className="text-2xl tracking-normal"> a month</span></p><p aria-live="polite" className="mt-2 text-lg text-secondary">{metres} square metres. {text}.</p></div>
      <div className="relative h-80 overflow-hidden rounded-[2.5rem] bg-muted sm:h-[34rem]"><img src="/gallery/photos/move-doors.webp" alt="" width={1500} height={1000} loading="lazy" className="absolute inset-0 size-full object-cover object-right opacity-25 grayscale" /><motion.img src="/gallery/photos/move-doors.webp" alt="A row of garages with red, blue and green doors" width={1500} height={1000} loading="lazy" initial={false} animate={{ clipPath: `inset(0% 0% 0% ${cut}% round 2.5rem)` }} transition={{ duration: 1, ease: EASE }} className="relative size-full object-cover object-right" /></div></div></section>
  );
}

export default function Moving() {
  const [home, setHome] = useState("2 rooms");
  const [items, setItems] = useState(HOMES["2 rooms"]);
  const [floors, setFloors] = useState(2);
  const pick = (name) => { setHome(name); setItems(HOMES[name]); };
  return (
    <Site font={font} light={["#0b6b4f", "#ffffff", "#ffffff", "#10201a", "#4a5a53", "#eaf0ed", "#f3f7f5", "#d3ddd8"]} dark={["#0e8361", "#ffffff", "#0a120f", "#edf5f1", "#b0beb7", "#1b2823", "#121c18", "#2f3f38", "#6fdcb0"]}>
      <header className={`${wrap} sticky top-0 z-40 flex h-20 items-center justify-between rounded-b-[2rem] bg-background`}><a href="#top" className={`rounded-xl text-3xl font-bold tracking-[-0.05em] ${focus}`}>Boxcar</a><NavLinks links={LINKS} /><div className="flex items-center gap-1"><Go href="tel:+4989000000" className="min-h-12 px-6 text-sm max-sm:hidden"><Phone size={16} aria-hidden="true" />089 000 000</Go><Menu links={LINKS} action="Book a move" /></div></header>
      <main>
        <section className="px-4 sm:px-6"><div className="relative mx-auto max-w-[77rem] overflow-hidden rounded-[2.5rem] bg-muted"><img src="/gallery/photos/move-street.webp" alt="A man in a cap carrying four boxes past a white van in front of a house" width={1800} height={1013} fetchPriority="high" className="h-80 w-full object-cover object-[62%_60%] sm:h-[max(28rem,calc(100svh-6rem))] sm:max-h-[46rem] sm:object-[50%_70%]" />
            <div className="flex flex-col gap-4 bg-card p-4 sm:absolute sm:inset-x-4 sm:bottom-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:rounded-[1.75rem] sm:bg-background sm:p-4 sm:pl-6"><h1 className="text-3xl font-semibold leading-none tracking-[-0.04em] sm:max-lg:w-full">House moves at a fixed price</h1><Picks label="Size of your home" value={home} onChange={pick} options={Object.keys(HOMES)} off="bg-muted text-foreground" chip="min-h-12 rounded-full px-5 font-semibold max-sm:flex-1 max-sm:whitespace-nowrap" /><p className="flex items-center justify-between gap-5"><span className="text-4xl font-semibold tracking-[-0.05em]"><Num value={quote(items, floors).price} format={euro} /></span><Go href="#load" className="min-h-12 px-6">See what fits</Go></p></div></div></section>
        <Load items={items} setItems={setItems} floors={floors} setFloors={setFloors} />
        <Day />
        <Weeks />
        <Packing />
        <Storage />
        <section className="px-4 sm:px-6"><div className="mx-auto grid max-w-[77rem] overflow-hidden rounded-[2.5rem] bg-card lg:grid-cols-[1fr_1.4fr]"><Photo name="move-man" tall alt="A smiling man in a green jacket holding two boxes" className="h-[28rem] lg:h-auto lg:max-h-[42rem]" /><div className="grid gap-12 p-6 sm:grid-cols-2 sm:p-12 lg:content-center">{[["In the price", Check, ["Forty boxes to borrow", "Blankets, straps, covers", "Beds apart and together", "Parking signs, both ends", "Insurance at new value"]], ["Not in the van", X, ["Gas bottles and petrol", "Paint and acid", "Cash and passports", "Cats, dogs, fish", "Other people's things"]]].map(([name, Icon, lines]) => <div key={name}><h2 className="text-4xl font-semibold tracking-[-0.04em]">{name}</h2><ul className="mt-6 divide-y divide-border text-lg">{lines.map((line) => <li key={line} className="flex items-center gap-3 py-3.5"><Icon size={19} aria-hidden="true" className="shrink-0 text-primary" />{line}</li>)}</ul></div>)}</div></div></section>
        <section id="questions" className={`${wrap} grid gap-10 py-16 lg:grid-cols-[1fr_1.5fr] lg:py-24`}><Reveal><h2 className={`${h2} lg:sticky lg:top-28`}>Before you lift anything</h2></Reveal><Faq items={FAQ} /></section>
        <section id="contact" className="px-4 pb-4 sm:px-6"><div className="mx-auto grid max-w-[77rem] gap-3 lg:grid-cols-2"><div className="relative min-h-80 overflow-hidden rounded-[2.5rem]"><Photo name="move-vest" alt="A mover in a yellow vest at the open side door of a white van" className="absolute inset-0" /></div><div className="rounded-[2.5rem] bg-card p-6 sm:p-12"><h2 className={h2}>Where from, where to?</h2><p className="mb-8 mt-4 max-w-md text-lg leading-7 text-secondary">We answer the same day with a fixed price and two dates.</p><Ask button="Ask for a fixed price" done={`A fixed price for ${home.toLowerCase()} and two dates will reach you today.`} text="Old address, new address, date" extra={<div className="sm:col-span-2"><p className="mb-2 text-sm font-medium">How much is it?</p><Picks label="Size of the home" value={home} onChange={pick} options={Object.keys(HOMES)} off="bg-muted text-foreground" /></div>} /></div></div></section>
      </main>
      <footer className="px-4 pb-4 sm:px-6"><div className="mx-auto max-w-[77rem] rounded-[2.5rem] bg-primary p-6 text-primary-foreground sm:p-12"><p aria-hidden="true" className="text-[24vw] font-semibold leading-[0.75] tracking-[-0.07em] sm:text-[19vw] xl:text-[16rem]">Boxcar</p><div className="mt-12 flex flex-wrap justify-between gap-8"><nav aria-label="Footer" className="flex flex-wrap gap-x-6">{LINKS.map(([label, href]) => <a key={href} href={href} className="flex min-h-9 items-center font-semibold underline-offset-4 hover:underline">{label}</a>)}</nav><address className="not-italic leading-7">Ladehof 5, Munich. <a href="mailto:hello@boxcar.example" className="font-semibold underline underline-offset-4">hello@boxcar.example</a><br />A sample site with sample prices.</address></div></div></footer>
    </Site>
  );
}
