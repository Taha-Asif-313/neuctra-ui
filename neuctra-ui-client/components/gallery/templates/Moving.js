"use client";

import { useRef, useState } from "react";
import { Lexend } from "next/font/google";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { Slider } from "@neuctra/ui";
import { Armchair, ArrowRight, Ban, Bed, Bike, Box, BookOpen, Check, Lamp, Minus, Package, PackageOpen, Phone, Piano, Plus, Refrigerator, ShieldCheck, Sofa, Truck, Tv, Warehouse, WashingMachine, Wine } from "lucide-react";
import { Ask, EASE, euro, Faq, focus, Go, Menu, Num, Photo, Picks, press, Reveal, Site, SPRING, wrap } from "./siteKit";

const font = Lexend({ subsets: ["latin"], display: "swap" });
const LINKS = [["Load the van", "#load"], ["Services", "#services"], ["Eight weeks", "#weeks"], ["Packing", "#packing"], ["Questions", "#questions"]];
const h2 = "text-balance text-4xl font-bold leading-[1] tracking-[-0.045em] sm:text-6xl";
const CARD = "#c99a5b";

// Each thing: icon, cubic metres, colour in the van.
const THINGS = { Sofa: [Sofa, 2.2, "#0f6b5c"], Bed: [Bed, 1.8, "#8fa8ff"], Armchair: [Armchair, 0.9, "#e4572e"], Fridge: [Refrigerator, 1, "#e9edf5"], Washer: [WashingMachine, 0.6, "#ffffff"], Piano: [Piano, 1.6, "#1b1b22"], Television: [Tv, 0.3, "#3b4256"], Bicycle: [Bike, 0.7, "#ffcf3f"], Lamp: [Lamp, 0.2, "#ffd98a"], "Ten boxes": [Package, 0.9, CARD] };
const VANS = [[8, "Small van", 2, 290], [16, "Big van", 2, 420], [26, "Truck", 3, 690], [99, "Truck, twice", 4, 1180]];
const SERVICES = [["Carry and drive", "Two to four people, blankets, straps and a van that fits.", "move-sofa", "Two men lifting a green velvet sofa in a bright room", Truck], ["Pack everything", "One day before. You leave with a toothbrush and come back to boxes.", "move-empty", "Taped boxes and a wrapped armchair in a flat", PackageOpen], ["Keep it for a while", "Dry, locked and yours. From one week.", "move-van", "A man in a cap stacking boxes inside a van", Warehouse], ["Just the heavy thing", "One piano, one wardrobe, one hour.", "move-man", "A smiling man carrying two boxes", Piano]];
const WEEKS = { 8: ["Tell us the date", "The last days of a month go first."], 7: ["Sell and give away", "If you did not touch it last year, it does not need a van."], 6: ["Tell the landlord", "And ask for a time to hand over the keys."], 5: ["Order boxes", "We bring them for free. Forty for two rooms is a good guess."], 4: ["New address", "Bank, doctor, insurance, internet. Internet first."], 3: ["Pack the cellar", "And everything you only use at Christmas."], 2: ["Ask the street", "We put up the parking signs. You tell the neighbours."], 1: ["Pack the kitchen", "Keep two plates, two forks and the coffee maker."], 0: ["Moving day", "We ring at eight. Have breakfast, open the doors, point at things."] };
const PACK = [["Plates", "Upright, never flat. Paper between each one.", Box, "#dfe7ff"], ["Glasses", "Socks inside, paper outside. Your socks move anyway.", Wine, "#ffe1d6"], ["Books", "Small boxes only. Twenty kilos is enough for every back.", BookOpen, "#ddf3e4"], ["Lamps", "Shade off, bulb out, cable taped to the foot.", Lamp, "#fff0c2"]];
const STORE = { Cupboard: [2, 29, "A few boxes and the skis"], Room: [8, 79, "One room, or everything you own at 24"], Garage: [18, 139, "A whole flat with the sofa standing up"] };
const FAQ = [["Is the price fixed?", "Yes. If it takes longer than we thought, that is our problem. Only a second piano changes it."], ["Do you take beds and wardrobes apart?", "And we put them together again. The screws travel in a bag taped to the frame."], ["What if it rains?", "Covers for sofas and mattresses are always in the van. Boxes run fast."], ["What if something breaks?", "We tell you on the spot, write it down together and our insurance pays what it costs new."], ["Can I ride along in the van?", "There is one free seat. You choose the music, within reason."]];

function VanDrawing({ children, className = "" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 760 330" className={className}>
      <rect x="10" y="20" width="520" height="240" rx="26" fill="#fff" stroke="#14172b" strokeWidth="8" />{children}
      <path d="M530 90h110q14 0 22 13l62 92q8 12 8 26v39H530Z" fill="#2541e8" stroke="#14172b" strokeWidth="8" strokeLinejoin="round" /><path d="M566 118h70l46 70H566Z" fill="#dfe7ff" stroke="#14172b" strokeWidth="8" strokeLinejoin="round" /><path d="M550 220h26" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
      {[130, 420, 640].map((cx) => <g key={cx}><circle cx={cx} cy="268" r="42" fill="#14172b" /><circle cx={cx} cy="268" r="17" fill="#fff" /></g>)}
    </svg>
  );
}

function Load() {
  const [items, setItems] = useState({ Sofa: 1, Bed: 1, "Ten boxes": 3, Lamp: 1 });
  const [floors, setFloors] = useState(2);
  const change = (name, by) => setItems({ ...items, [name]: Math.max(0, (items[name] ?? 0) + by) });
  const list = Object.entries(items).flatMap(([name, count]) => Array.from({ length: count }, (_, index) => [name, index]));
  const size = list.reduce((sum, [name]) => sum + THINGS[name][1], 0);
  const [room, van, people, base] = VANS.find(([most]) => size <= most);
  const price = size ? Math.round((base + size * 14 + floors * size * 3.5) / 10) * 10 : 0;
  // Things are stacked in columns from the front wall. Area follows size, so a full van looks full.
  const boxes = [];
  let x = 26;
  let y = 250;
  let wide = 0;
  const scale = 420 / Math.min(26, Math.max(8, room === 99 ? size : room));
  for (const [name, index] of list) {
    const area = THINGS[name][1] * scale * 95;
    const height = Math.min(210, Math.max(26, Math.sqrt(area) * 0.82));
    const width = Math.min(150, area / height / 1.05);
    if (y - height < 32) { x += wide + 4; y = 250; wide = 0; }
    if (x + width > 520) break;
    boxes.push([`${name}${index}`, x, y - height, width, height - 4, THINGS[name][2]]);
    y -= height;
    wide = Math.max(wide, width);
  }
  return (
    <section id="load" className="px-3"><div className="rounded-[2.5rem] bg-card py-14 lg:py-20"><div className={wrap}>
      <Reveal className="flex flex-wrap items-end justify-between gap-6"><h2 className={`${h2} max-w-2xl`}>Load the van, see the price</h2><p className="max-w-sm leading-7 text-secondary">Press what you own. The van grows when it has to.</p></Reveal>
      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        <div><ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">{Object.entries(THINGS).map(([name, [Icon]]) => {
          const count = items[name] ?? 0;
          return <li key={name} className={`relative rounded-3xl transition-colors duration-300 ${count ? "bg-primary text-primary-foreground" : "bg-muted"}`}><button type="button" aria-label={`Add ${name.toLowerCase()}, ${count} in the van`} disabled={count >= 9} onClick={() => change(name, 1)} className={`flex h-28 w-full cursor-pointer flex-col justify-between rounded-3xl p-4 text-left font-semibold ${press} ${focus}`}><span className="flex justify-between"><Icon size={26} strokeWidth={1.7} aria-hidden="true" />{!count && <Plus size={18} aria-hidden="true" />}</span>{name}</button>{count > 0 && <span className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-background p-1 text-foreground"><button type="button" aria-label={`Remove one ${name.toLowerCase()}`} onClick={() => change(name, -1)} className={`grid size-7 cursor-pointer place-items-center rounded-full bg-muted ${focus}`}><Minus size={14} aria-hidden="true" /></button><motion.b key={count} initial={{ scale: 1.6 }} animate={{ scale: 1 }} className="min-w-5 pr-1 text-center text-sm tabular-nums">{count}</motion.b></span>}</li>;
        })}</ul><div className="mt-6"><Slider label="Floors without a lift, both homes" min={0} max={10} value={floors} onChange={setFloors} showValue /></div></div>
        <div className="flex flex-col justify-between rounded-[2rem] bg-[#dfe7ff] p-5 text-[#14172b] sm:p-8"><motion.div animate={{ x: size > 16 ? 0 : 6 }}><VanDrawing className="w-full"><AnimatePresence>{boxes.map(([key, left, top, width, height, colour]) => <motion.rect key={key} initial={{ x: left, y: -80, width, height, opacity: 0 }} animate={{ x: left, y: top, width, height, opacity: 1 }} exit={{ opacity: 0, y: -80 }} transition={{ type: "spring", stiffness: 160, damping: 20 }} rx="9" fill={colour} stroke="#14172b" strokeWidth="4" />)}</AnimatePresence></VanDrawing></motion.div>
          <div aria-live="polite" className="mt-6 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end"><div><p className="font-semibold">{size ? `${van}, ${people} people, ${size.toFixed(1)} cubic metres` : "The van is empty"}</p><p className="text-6xl font-bold tracking-[-0.06em] sm:text-7xl"><Num value={price} format={euro} /></p><p>Fixed price inside the city</p></div><Go className="bg-[#2541e8]! text-white!">Keep this price <ArrowRight size={18} aria-hidden="true" /></Go></div></div>
      </div>
    </div></div></section>
  );
}

function Services() {
  return (
    <section id="services" className={`${wrap} py-16 lg:py-24`}><Reveal><h2 className={`${h2} max-w-3xl`}>All of it, or only the heavy part</h2></Reveal>
      <ul className="mt-10 grid gap-4 md:grid-cols-2">{SERVICES.map(([name, text, photo, alt, Icon], index) => <Reveal as="li" key={name} order={index % 2} className={`group relative flex h-[28rem] flex-col overflow-hidden rounded-[2.5rem] bg-card ${index % 2 ? "md:mt-10 md:-mb-10" : ""}`}><Photo name={photo} alt={alt} tall={photo === "move-man"} className="min-h-0 flex-1" /><div className="relative p-6 sm:p-8"><span aria-hidden="true" className="absolute -top-8 right-6 grid size-16 place-items-center rounded-2xl bg-primary text-primary-foreground transition-transform duration-500 group-hover:-translate-y-2 group-hover:rotate-6 motion-reduce:transform-none"><Icon size={28} /></span><h3 className="text-3xl font-bold tracking-[-0.03em]">{name}</h3><p className="mt-2 max-w-sm leading-7 text-secondary">{text}</p></div></Reveal>)}</ul></section>
  );
}

function Weeks() {
  const [left, setLeft] = useState(4);
  const [name, text] = WEEKS[left];
  return (
    <section id="weeks" className="px-3 pt-10"><div className="overflow-hidden rounded-[2.5rem] bg-primary py-16 text-primary-foreground lg:py-24"><div className={wrap}><Reveal><h2 className={h2}>Eight weeks, eight small things</h2></Reveal>
      <div className="mt-10 grid items-end gap-8 lg:grid-cols-[auto_1fr]"><div aria-hidden="true" className="relative h-52 w-64 overflow-hidden sm:h-72 sm:w-96"><AnimatePresence mode="popLayout" initial={false}><motion.p key={left} initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }} transition={{ duration: 0.5, ease: EASE }} className="absolute inset-0 text-[15rem] font-bold leading-[0.85] tracking-[-0.08em] sm:text-[22rem]">{left}</motion.p></AnimatePresence></div>
        <div aria-live="polite" className="min-h-40"><p className="font-semibold">{left === 0 ? "Today" : left === 1 ? "One week left" : `${left} weeks left`}</p><motion.div key={left} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}><h3 className="mt-2 text-4xl font-bold tracking-[-0.04em] sm:text-5xl">{name}</h3><p className="mt-3 max-w-lg text-lg leading-8">{text}</p></motion.div></div></div>
      <ol className="mt-10 grid grid-cols-9 gap-1.5 sm:gap-2">{[8, 7, 6, 5, 4, 3, 2, 1, 0].map((week) => <li key={week}><button type="button" aria-label={week ? `${week} weeks left` : "Moving day"} aria-pressed={left === week} onClick={() => setLeft(week)} className={`grid w-full cursor-pointer place-items-end rounded-xl p-0 transition-all duration-500 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground sm:rounded-2xl ${week >= left ? "h-20 bg-background text-foreground" : "h-12 bg-primary-foreground/20"}`}><span className="w-full pb-2 text-center text-sm font-bold">{week || <Truck size={16} aria-hidden="true" className="mx-auto" />}</span></button></li>)}</ol></div></div></section>
  );
}

/** The van drives the dashed road from the old home to the new one while you scroll. */
function Trip() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.75", "end 0.65"] });
  const offset = useTransform(scrollYProgress, (value) => `${value * 100}%`);
  const stops = [["08:00", "We ring", "Coffee is nice, not necessary."], ["08:20", "Covers on", "Door frames, stairs and floors first."], ["09:00", "Everything out", "The heavy things while we are fresh."], ["12:30", "On the road", "You ride along or go ahead with the keys."], ["15:00", "Everything in", "Each box into the room written on it."], ["17:00", "Your bed stands", "We go when you can sleep there."]];
  return (
    <section ref={ref} className={`${wrap} grid grid-cols-1 gap-10 py-16 lg:grid-cols-2 lg:gap-20 lg:py-24`}><div><Reveal className="lg:sticky lg:top-28"><h2 className={h2}>From this door to that door</h2><p className="mt-4 max-w-md text-lg leading-8 text-secondary">A normal move with two rooms, second floor, no lift.</p><Photo name="move-talk" alt="Two movers with boxes in an empty bright flat" className="mt-8 h-72 rounded-[2rem] max-lg:hidden xl:h-96" /></Reveal></div>
      <div className="relative"><div aria-hidden="true" className="absolute inset-y-0 left-3 w-5 overflow-hidden rounded-full bg-border sm:left-5"><motion.div style={{ scaleY: scrollYProgress }} className="size-full origin-top bg-primary" /></div>
        <motion.span aria-hidden="true" style={{ top: offset }} className="absolute left-0 z-10 -mt-6 grid size-11 place-items-center rounded-full bg-foreground text-background sm:size-15"><Truck className="size-5 sm:size-7" /></motion.span>
        <ol className="relative space-y-4">{stops.map(([time, name, text], index) => <Reveal as="li" key={time} from="right" className={`ml-16 rounded-[2rem] bg-card p-6 sm:ml-24 sm:p-7 ${index % 2 ? "" : "sm:mr-16"}`}><p className="font-bold tabular-nums text-primary">{time}</p><h3 className="mt-1 text-2xl font-bold tracking-tight">{name}</h3><p className="mt-1 text-secondary">{text}</p></Reveal>)}</ol></div></section>
  );
}

function Packing() {
  const [open, setOpen] = useState([0]);
  return (
    <section id="packing" className="px-3"><div className="rounded-[2.5rem] bg-foreground py-16 text-background lg:py-24"><div className={wrap}><Reveal className="flex flex-wrap items-end justify-between gap-6"><h2 className={h2}>Open a box</h2><p className="max-w-sm leading-7">Four things that break in other people&apos;s moves.</p></Reveal>
      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{PACK.map(([name, text, Icon, colour], index) => {
        const on = open.includes(index);
        return <Reveal as="li" key={name} order={index}><button type="button" aria-expanded={on} onClick={() => setOpen(on ? open.filter((item) => item !== index) : [...open, index])} className="relative block h-80 w-full cursor-pointer text-left focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-background">
          <motion.span initial={false} animate={{ y: on ? 0 : 130 }} transition={SPRING} style={{ backgroundColor: colour }} className="absolute inset-x-4 top-0 h-52 rounded-[1.75rem] p-5 text-[#14172b]"><Icon size={26} aria-hidden="true" /><span className={`mt-3 block font-medium leading-6 ${on ? "" : "invisible"}`}>{text}</span></motion.span>
          <span className="absolute inset-x-0 bottom-0 h-40 rounded-[1.75rem] bg-[#c99a5b] p-5 text-[#2b1a05]"><motion.span aria-hidden="true" initial={false} animate={{ rotate: on ? -28 : 0 }} transition={SPRING} className="absolute -top-3 left-0 h-6 w-1/2 origin-left rounded-l-xl bg-[#a87a3d]" /><motion.span aria-hidden="true" initial={false} animate={{ rotate: on ? 28 : 0 }} transition={SPRING} className="absolute -top-3 right-0 h-6 w-1/2 origin-right rounded-r-xl bg-[#b98848]" /><b className="absolute bottom-5 left-5 text-3xl font-bold tracking-tight">{name}</b></span>
        </button></Reveal>;
      })}</ul></div></div></section>
  );
}

function Store() {
  const [size, setSize] = useState("Room");
  const [metres, price, text] = STORE[size];
  const wide = { Cupboard: 90, Room: 170, Garage: 250 }[size];
  return (
    <section className={`${wrap} py-16 lg:py-24`}><div className="grid items-center gap-8 rounded-[2.5rem] bg-muted p-6 sm:p-12 lg:grid-cols-2"><div><h2 className={h2}>The new flat is not ready?</h2><p className="mt-4 text-lg leading-8 text-secondary">Leave your things with us. Pay by the month, stop by the day.</p><Picks className="mt-7" label="Storage size" value={size} onChange={setSize} options={Object.keys(STORE)} /><p className="mt-7 text-6xl font-bold tracking-[-0.05em]"><Num value={price} format={euro} /><span className="text-xl font-semibold tracking-normal"> a month</span></p><p aria-live="polite" className="mt-2 text-secondary">{metres} square metres. {text}.</p></div>
      <svg aria-hidden="true" viewBox="0 0 400 300" className="w-full text-foreground"><path d="M30 280V60L200 14l170 46v220Z" fill="var(--card)" stroke="currentColor" strokeWidth="8" strokeLinejoin="round" /><motion.rect initial={false} animate={{ x: 200 - wide / 2, width: wide }} transition={SPRING} y="110" height="166" rx="10" className="fill-primary" /><motion.g initial={false} animate={{ scaleX: wide / 170 }} transition={SPRING} style={{ transformOrigin: "200px 200px" }}>{[132, 154, 176].map((line) => <path key={line} d={`M125 ${line}h150`} stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.6" />)}</motion.g>{Array.from({ length: metres / 2 }, (_, index) => <motion.rect key={index} initial={{ y: 100, opacity: 0 }} animate={{ y: 246 - Math.floor(index / 5) * 32, opacity: 1 }} transition={{ ...SPRING, delay: index * 0.05 }} x={200 - (Math.min(5, metres / 2) * 36) / 2 + (index % 5) * 36 + 2} width="32" height="28" rx="5" fill={CARD} stroke="#14172b" strokeWidth="3" />)}</svg></div></section>
  );
}

export default function Moving() {
  const [rooms, setRooms] = useState("2 rooms");
  return (
    <Site font={font} light={["#2541e8", "#ffffff", "#f2f4fb", "#14172b", "#525873", "#e1e6f5", "#ffffff", "#ced5ea"]} dark={["#93a5ff", "#0a1145", "#0b0d19", "#eef0fa", "#b3b9d2", "#1d2136", "#141728", "#323855"]}>
      <header className="sticky top-3 z-40 px-3"><div className="mx-auto flex h-16 max-w-3xl items-center justify-between rounded-[1.5rem] bg-foreground pl-5 pr-2 text-background"><a href="#top" className="flex items-center gap-2 rounded-lg text-lg font-bold tracking-tight focus-visible:outline-3 focus-visible:outline-background"><Box size={22} aria-hidden="true" />Boxcar</a><nav aria-label="Main" className="hidden md:flex">{LINKS.slice(0, 4).map(([label, href]) => <a key={href} href={href} className="rounded-xl px-3 py-2 text-sm font-medium transition-colors hover:bg-background/15 focus-visible:outline-3 focus-visible:outline-background">{label}</a>)}</nav><div className="flex items-center"><Go className="min-h-12 rounded-2xl px-5 text-sm max-sm:hidden">Book</Go><Menu links={LINKS} action="Book a move" className="text-background! md:hidden" /></div></div></header>
      <main>
        <section className="-mt-16 px-3 pb-16 pt-3 lg:pb-24"><div className="relative overflow-hidden rounded-[2.5rem] bg-primary/10 pt-28 lg:pt-36"><div className={`${wrap} text-center`}><h1 className="mx-auto max-w-5xl text-balance text-6xl font-bold leading-[0.9] tracking-[-0.06em] sm:text-8xl xl:text-9xl">Sit down. We carry.</h1><p className="mx-auto mt-6 max-w-lg text-lg leading-8 text-secondary">Moves across town and across the country, at a price that is fixed before the first box.</p><div className="mt-8 flex flex-wrap justify-center gap-3"><Go href="#load">Load the van</Go><Go href="tel:+4989000000" tone="plain"><Phone size={18} aria-hidden="true" />089 000 000</Go></div></div>
          <div className="relative mx-auto mt-10 max-w-6xl px-3 sm:px-6"><Photo eager name="move-sofa" alt="Two movers lifting a green velvet sofa in a room with arched windows" className="h-72 rounded-t-[2.5rem] sm:h-[32rem]" />
            {[["left-0 top-8 sm:-left-2 lg:left-0", "Books", -8], ["right-0 top-24 sm:right-2", "Kitchen", 7]].map(([place, label, tilt], index) => <motion.span key={label} aria-hidden="true" drag dragSnapToOrigin initial={{ y: -160, rotate: 0 }} animate={{ y: 0, rotate: tilt }} transition={{ type: "spring", stiffness: 110, damping: 11, delay: 0.3 + index * 0.18 }} whileDrag={{ scale: 1.08 }} className={`absolute grid h-24 w-28 cursor-grab place-items-center rounded-2xl bg-[#c99a5b] font-bold text-[#2b1a05] active:cursor-grabbing max-sm:hidden sm:h-32 sm:w-40 ${place}`}><span className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 bg-[#e6c08a]" /><span className="relative rounded-lg bg-white px-3 py-1">{label}</span></motion.span>)}</div></div></section>
        <Load />
        <Services />
        <Weeks />
        <Trip />
        <Packing />
        <Store />
        <section className="px-3"><div className="grid gap-3 lg:grid-cols-[1fr_1fr_1.2fr]"><Reveal className="rounded-[2.5rem] bg-card p-6 sm:p-10"><ShieldCheck size={32} aria-hidden="true" className="text-primary" /><h2 className="mt-6 text-3xl font-bold tracking-[-0.03em]">In the price</h2><ul className="mt-5 space-y-3">{["Forty boxes to borrow", "Blankets, straps, covers", "Beds apart and together", "Parking signs, both ends", "Insurance at new value"].map((line) => <li key={line} className="flex gap-3"><Check size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />{line}</li>)}</ul></Reveal><Reveal order={1} className="rounded-[2.5rem] bg-card p-6 sm:p-10"><Ban size={32} aria-hidden="true" className="text-primary" /><h2 className="mt-6 text-3xl font-bold tracking-[-0.03em]">Not in the van</h2><ul className="mt-5 space-y-3">{["Gas bottles and petrol", "Paint and acid", "Cash and passports", "Cats, dogs, fish", "Other people's things"].map((line) => <li key={line} className="flex gap-3"><Minus size={20} aria-hidden="true" className="mt-0.5 shrink-0" />{line}</li>)}</ul></Reveal><Reveal order={2} className="relative min-h-96 overflow-hidden rounded-[2.5rem]"><Photo name="move-man" tall alt="A man in a green shirt carrying boxes and smiling" className="absolute inset-0" /></Reveal></div></section>
        <section id="questions" className={`${wrap} max-w-4xl py-16 lg:py-24`}><Reveal><h2 className={`${h2} mb-10`}>Before you lift anything</h2></Reveal><Faq items={FAQ} /></section>
        <section id="contact" className="px-3 pb-3"><div className="grid gap-8 rounded-[2.5rem] bg-primary/10 p-3 lg:grid-cols-2"><div className="flex flex-col justify-between gap-10 p-4 sm:p-9"><div><h2 className={h2}>Where from, where to?</h2><p className="mt-4 max-w-md text-lg leading-8 text-secondary">We answer the same day with a fixed price and two dates.</p></div><VanDrawing className="w-full max-w-lg"><g fill={CARD} stroke="#14172b" strokeWidth="4">{[[30, 170, 84], [30, 92, 74], [120, 150, 104], [230, 190, 64], [230, 120, 66], [302, 170, 84], [392, 140, 114]].map(([x, y, size]) => <rect key={`${x}${y}`} x={x} y={y} width={size} height={Math.min(size, 252 - y)} rx="9" />)}</g></VanDrawing></div><div className="rounded-[2rem] bg-card p-6 sm:p-10"><Ask button="Ask for a fixed price" done={`A fixed price for ${rooms} and two dates will reach you today.`} text="Old address, new address, date" extra={<div className="sm:col-span-2"><p className="mb-2 text-sm font-medium">How much is it?</p><Picks label="Size of the home" value={rooms} onChange={setRooms} options={["1 room", "2 rooms", "3 rooms", "A house"]} off="bg-muted text-foreground" /></div>} /></div></div></section>
      </main>
      <footer className="p-3 pt-0"><div className="rounded-[2.5rem] bg-foreground p-6 text-background sm:p-12"><div className="flex flex-wrap items-end justify-between gap-10"><p className="text-6xl font-bold tracking-[-0.06em] sm:text-9xl">Boxcar</p><address className="not-italic leading-8">Ladehof 5, Munich<br /><a href="mailto:hello@boxcar.example" className="font-semibold underline underline-offset-4">hello@boxcar.example</a><br />A sample site with sample prices</address></div><nav aria-label="Footer" className="mt-8 flex flex-wrap gap-x-6">{LINKS.map(([label, href]) => <a key={href} href={href} className="flex min-h-9 items-center font-semibold underline-offset-4 hover:underline">{label}</a>)}</nav></div></footer>
    </Site>
  );
}
