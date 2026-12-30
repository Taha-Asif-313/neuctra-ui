"use client";

import { useRef, useState } from "react";
import { Bricolage_Grotesque } from "next/font/google";
import { AnimatePresence, motion } from "framer-motion";
import { Button, Input, Slider } from "@neuctra/ui";
import { ArrowRight, Bath, BedDouble, Building2, CalendarCheck, Check, Clock, CookingPot, Droplets, Dog, House, KeyRound, Leaf, MapPin, Minus, Phone, Plus, Sofa, Sparkles, SprayCan, Truck, Wind } from "lucide-react";
import { Ask, EASE, euro, Faq, focus, Go, Menu, NavLinks, Num, Photo, Picks, press, Reveal, Site, SPRING, wrap } from "./siteKit";

const font = Bricolage_Grotesque({ subsets: ["latin"], display: "swap", preload: false });
const LINKS = [["Services", "#services"], ["What we clean", "#rooms"], ["Price", "#price"], ["The visit", "#visit"], ["Questions", "#questions"]];
const h2 = "text-balance text-4xl font-bold leading-[1.02] tracking-[-0.035em] sm:text-6xl";

const SERVICES = [
  ["Every week or two", "The same person, the same day, the same key on the same hook.", "clean-counter", "A man in a checked shirt wiping a kitchen counter", CalendarCheck, "md:col-span-3 md:row-span-2"],
  ["Windows", "Inside, outside and the frames.", "clean-glass", "A yellow glove pulling a squeegee over wet glass", Droplets, "md:col-span-3"],
  ["Moving out", "Empty flat, full deposit back.", "clean-sofa", "A large empty room with a wooden floor", KeyRound, "md:col-span-2"],
  ["Offices", "Before eight or after six.", null, "", Building2, "md:col-span-1"],
];
const ROOMS = {
  Kitchen: [CookingPot, "kitchen", ["Hob, sink and taps", "Doors and handles", "Inside the microwave", "Bin emptied and wiped", "Floor under the table", "Crumbs behind the toaster"]],
  Bathroom: [Bath, "clean-light", ["Shower glass without streaks", "Tiles and joints", "Toilet, also behind it", "Mirror and taps", "Fresh towels folded", "Floor into the corners"]],
  Bedroom: [BedDouble, "room", ["Bed made, sheets changed", "Dust on top of the wardrobe", "Window sill", "Mirror", "Vacuum under the bed", "Clothes on a chair stay on the chair"]],
  "Living room": [Sofa, "clean-room", ["Shelves, books lifted", "Sofa vacuumed", "Lamps and switches", "Table polished", "Skirting boards", "Plants dusted, not moved"]],
};
const OFTEN = { Weekly: [0.85, "every week"], "Every two weeks": [1, "every two weeks"], Once: [1.25, "for one visit"] };
const VISIT = [[0, "We ring", "Shoes off, phone away, a short look around with you."], [10, "Dust, top to bottom", "Shelves first, so nothing falls on a clean floor."], [45, "Kitchen", "The longest part. Grease takes time, not force."], [85, "Bathroom", "Its own cloths and its own bucket. Always."], [120, "Floors", "We walk backwards to the front door."], [145, "Last look", "We send three photos and lock up."]];
const SCENTS = { Lemon: ["#f5d547", "Bright, gone after an hour."], Lavender: ["#a895d6", "For bedrooms, mostly."], Pine: ["#6fa37d", "Smells like your grandparents were right."], Nothing: ["#dfe8ea", "No scent at all. Good for noses, babies and cats."] };
const AREAS = { "10": "Tuesday", "11": "Thursday", "12": "Monday", "13": "Wednesday", "20": "Friday" };
const FAQ = [["Do I have to be at home?", "No. Most people give us a key. It hangs on a numbered hook in our office, without your address on it."], ["Will it always be the same person?", "Yes. If they are ill or away, we call you first and you decide whether someone else comes."], ["What if something breaks?", "We tell you the same day and our insurance pays. You will never find a glued vase."], ["Do you bring everything?", "Cloths, buckets, products and a vacuum. If you have a favourite, leave it out and we use yours."], ["We have a dog. Is that fine?", "Very. Tell us the name and where the treats are."], ["How do I stop?", "Send a message two days before the next visit. There is no contract to end."]];

/** Hold the squeegee and pull. The left side is clean, the right side is waiting. */
function Wiper() {
  const [at, setAt] = useState(46);
  const box = useRef(null);
  const follow = (event) => {
    if (event.type === "pointermove" && event.pointerType !== "mouse" && !event.buttons) return;
    const edge = box.current.getBoundingClientRect();
    setAt(Math.min(100, Math.max(0, ((event.clientX - edge.left) / edge.width) * 100)));
  };
  const word = at > 97 ? "All clean" : at < 3 ? "Quite a mess" : `${Math.round(at)}% clean`;
  return (
    <div>
      <div ref={box} onPointerDown={follow} onPointerMove={follow} className="relative h-80 touch-pan-y select-none overflow-hidden rounded-[2.5rem] bg-muted sm:h-[30rem]">
        <img src="/gallery/photos/clean-light.webp" alt="A bright living room with a white sofa" width={1280} height={720} fetchPriority="high" draggable={false} className="absolute inset-0 size-full object-cover" />
        <div aria-hidden="true" style={{ clipPath: `inset(0 0 0 ${at}%)` }} className="absolute inset-0">
          <img src="/gallery/photos/clean-light.webp" alt="" width={1280} height={720} draggable={false} className="size-full object-cover [filter:sepia(0.75)_brightness(0.62)_contrast(0.9)]" />
          <svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full text-[#3b2e1a]">{Array.from({ length: 70 }, (_, dot) => <circle key={dot} cx={(dot * 97) % 600} cy={(dot * 61 + dot * dot * 7) % 400} r={1.5 + (dot % 5) * 1.6} fill="currentColor" opacity={0.35 + (dot % 4) * 0.12} />)}<path d="M330 90c60-30 90 30 40 50s-10 60 50 40M420 300c30-40 90-20 80 20" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" opacity="0.45" /></svg>
        </div>
        <div aria-hidden="true" style={{ left: `${at}%` }} className="absolute inset-y-0 w-0"><span className="absolute inset-y-4 -left-1.5 w-3 rounded-full bg-foreground" /><span className="absolute left-0 top-1/2 h-3 w-16 -translate-y-1/2 rounded-r-full bg-primary" /><span className="absolute left-14 top-1/2 grid size-14 -translate-y-1/2 place-items-center rounded-full bg-primary text-primary-foreground"><SprayCan size={22} /></span></div>
        <p aria-hidden="true" className="absolute bottom-4 left-4 rounded-full bg-background px-4 py-2 text-sm font-semibold tabular-nums">{word}</p>
      </div>
      <label className="sr-only" htmlFor="wipe">Wipe the room clean</label><input id="wipe" type="range" min={0} max={100} value={Math.round(at)} onChange={(event) => setAt(Number(event.target.value))} aria-valuetext={word} className={`mt-5 w-full cursor-pointer accent-primary ${focus}`} />
    </div>
  );
}

function Services() {
  return (
    <section id="services" className={`${wrap} py-16 lg:py-24`}>
      <Reveal className="flex flex-wrap items-end justify-between gap-6"><h2 className={`${h2} max-w-2xl`}>Four jobs, done properly</h2><p className="max-w-sm leading-7 text-secondary">We do not wash cars, carpets or dogs. That leaves more time for the things we do.</p></Reveal>
      <ul className="mt-10 grid auto-rows-[15rem] gap-4 md:grid-cols-6">
        {SERVICES.map(([name, text, photo, alt, Icon, size], order) => (
          <Reveal as="li" key={name} order={order} className={`group relative overflow-hidden rounded-[2rem] ${size} ${photo ? "" : "bg-primary text-primary-foreground"}`}>
            {photo && <Photo name={photo} alt={alt} className="absolute inset-0 transition-transform duration-700 group-hover:scale-105 motion-reduce:transform-none" />}
            <div className={photo ? "absolute inset-x-3 bottom-3 flex items-start gap-3 rounded-3xl bg-background p-4" : "flex h-full flex-col justify-between p-5"}><Icon size={24} aria-hidden="true" className={photo ? "mt-0.5 shrink-0 text-primary" : "shrink-0"} /><div><h3 className="text-xl font-bold tracking-tight">{name}</h3><p className={photo ? "text-sm leading-6 text-secondary" : "mt-1 text-sm leading-6"}>{text}</p></div></div>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

function Rooms() {
  const [room, setRoom] = useState("Kitchen");
  const [, photo, jobs] = ROOMS[room];
  return (
    <section id="rooms" className="px-3"><div className="rounded-[2.5rem] bg-card py-16 lg:py-24"><div className={wrap}>
      <Reveal><h2 className={`${h2} max-w-3xl`}>Pick a room and see the list</h2></Reveal>
      <div role="group" aria-label="Room" className="mt-8 flex gap-2 overflow-x-auto pb-2">{Object.entries(ROOMS).map(([name, [Icon]]) => <button key={name} type="button" aria-pressed={room === name} onClick={() => setRoom(name)} className={`relative isolate flex min-h-12 shrink-0 cursor-pointer items-center gap-2 rounded-full px-5 font-semibold transition-colors ${focus} ${room === name ? "text-primary-foreground" : "bg-muted"}`}>{room === name && <motion.span layoutId="room" aria-hidden="true" transition={SPRING} className="absolute inset-0 -z-10 rounded-full bg-primary" />}<Icon size={18} aria-hidden="true" />{name}</button>)}</div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2 lg:gap-12">
        <div className="relative h-72 overflow-hidden rounded-[2rem] bg-muted sm:h-[26rem]"><AnimatePresence initial={false}><motion.img key={photo} src={`/gallery/photos/${photo}.webp`} alt={`A clean ${room.toLowerCase()}`} width={1280} height={853} loading="lazy" initial={{ clipPath: "inset(0% 100% 0% 0%)" }} animate={{ clipPath: "inset(0% 0% 0% 0%)" }} exit={{ opacity: 0.99 }} transition={{ duration: 0.7, ease: EASE }} className="absolute inset-0 size-full object-cover" /></AnimatePresence></div>
        <ul key={room} className="grid content-center gap-1">{jobs.map((job, order) => <motion.li key={job} initial={{ opacity: 0, x: 24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 + order * 0.07, duration: 0.4, ease: EASE }} className="flex items-center gap-4 rounded-2xl py-2 text-lg font-medium sm:text-xl"><motion.span aria-hidden="true" initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ ...SPRING, delay: 0.25 + order * 0.07 }} className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><Check size={17} /></motion.span>{job}</motion.li>)}</ul>
      </div>
    </div></div></section>
  );
}

function Stepper({ label, icon: Icon, value, onChange, max }) {
  const button = `grid size-11 cursor-pointer place-items-center rounded-full bg-background text-foreground disabled:cursor-default disabled:opacity-40 ${press} ${focus}`;
  return <div role="group" aria-label={label} className="flex items-center justify-between rounded-3xl bg-muted p-3 pl-5"><span className="flex items-center gap-3 font-semibold"><Icon size={20} aria-hidden="true" className="text-primary" />{label}</span><span className="flex items-center gap-2"><button type="button" aria-label={`Fewer: ${label}`} disabled={value <= 1} onClick={() => onChange(value - 1)} className={button}><Minus size={18} aria-hidden="true" /></button><output className="w-7 text-center text-xl font-bold tabular-nums">{value}</output><button type="button" aria-label={`More: ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)} className={button}><Plus size={18} aria-hidden="true" /></button></span></div>;
}

function Price() {
  const [rooms, setRooms] = useState(3);
  const [baths, setBaths] = useState(1);
  const [often, setOften] = useState("Every two weeks");
  const [more, setMore] = useState([]);
  const minutes = 40 + rooms * 25 + baths * 30 + more.length * 25;
  const [rate, words] = OFTEN[often];
  const price = Math.round((minutes / 60) * 32 * rate);
  return (
    <section id="price" className={`${wrap} py-16 lg:py-24`}>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.25fr_1fr]">
        <Reveal className="rounded-[2.5rem] bg-card p-5 sm:p-10"><h2 className={h2}>Your price, right now</h2><p className="mt-3 text-secondary">No call, no visit first. This is what you pay.</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2"><Stepper label="Rooms" icon={House} value={rooms} onChange={setRooms} max={9} /><Stepper label="Bathrooms" icon={Bath} value={baths} onChange={setBaths} max={4} /></div>
          <h3 className="mb-3 mt-7 font-semibold">How often?</h3><Picks label="How often" value={often} onChange={setOften} options={Object.keys(OFTEN)} off="bg-muted text-foreground" />
          <h3 className="mb-3 mt-7 font-semibold">Anything extra?</h3><div className="flex flex-wrap gap-2">{["Oven inside", "Fridge inside", "Windows", "Ironing"].map((name) => <button key={name} type="button" aria-pressed={more.includes(name)} onClick={() => setMore(more.includes(name) ? more.filter((item) => item !== name) : [...more, name])} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-5 text-sm font-semibold ${press} ${focus} ${more.includes(name) ? "bg-foreground text-background" : "bg-muted"}`}>{more.includes(name) ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}{name}</button>)}</div>
        </Reveal>
        <Reveal from="right" className="flex flex-col justify-between overflow-hidden rounded-[2.5rem] bg-primary p-6 text-primary-foreground sm:p-10">
          <div><p className="text-lg font-semibold">{words[0].toUpperCase() + words.slice(1)}</p><p className="mt-2 text-7xl font-bold tracking-[-0.05em] sm:text-8xl"><Num value={price} format={euro} /></p><p className="mt-3 flex items-center gap-2"><Clock size={18} aria-hidden="true" />{Math.floor(minutes / 60)} hours {minutes % 60 ? `${minutes % 60} minutes` : ""}, products included</p></div>
          {/* Each room is a tile that pops in. */}
          <ul aria-hidden="true" className="my-8 flex min-h-28 flex-wrap content-end gap-2"><AnimatePresence>{[...Array.from({ length: rooms }, (_, index) => ["room", index]), ...Array.from({ length: baths }, (_, index) => ["bath", index])].map(([kind, index]) => <motion.li key={kind + index} layout initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={SPRING} className="grid size-12 place-items-center rounded-2xl bg-background text-foreground">{kind === "room" ? <House size={20} /> : <Bath size={20} />}</motion.li>)}</AnimatePresence></ul>
          <Go tone="plain">Book this <ArrowRight size={18} aria-hidden="true" /></Go>
        </Reveal>
      </div>
    </section>
  );
}

function Visit() {
  const [minute, setMinute] = useState(45);
  const step = VISIT.findLastIndex(([start]) => start <= minute);
  const [, name, text] = VISIT[step];
  return (
    <section id="visit" className="px-3"><div className="rounded-[2.5rem] bg-foreground py-16 text-background lg:py-24"><div className={wrap}>
      <Reveal className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-end"><h2 className={h2}>A visit, minute by minute</h2><p className="max-w-md text-lg leading-8">Pull the clock forward. This is a normal Tuesday in a flat with three rooms.</p></Reveal>
      <div className="mt-12 grid gap-8 lg:grid-cols-[auto_1fr] lg:items-center lg:gap-16">
        <div className="relative mx-auto size-60 sm:size-72"><svg aria-hidden="true" viewBox="0 0 200 200" className="size-full -rotate-90"><circle cx="100" cy="100" r="88" fill="none" stroke="currentColor" strokeWidth="14" opacity="0.18" /><motion.circle cx="100" cy="100" r="88" fill="none" strokeWidth="14" strokeLinecap="round" animate={{ pathLength: Math.max(0.01, minute / 150) }} transition={{ duration: 0.3 }} className="stroke-primary" /></svg><p className="absolute inset-0 grid place-content-center text-center"><span className="text-6xl font-bold tabular-nums tracking-[-0.05em]">{Math.floor(minute / 60)}:{String(minute % 60).padStart(2, "0")}</span><span>of 2:30</span></p></div>
        <div><div aria-live="polite" className="min-h-36"><AnimatePresence mode="wait" initial={false}><motion.div key={name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.25, ease: EASE }}><h3 className="text-4xl font-bold tracking-tight sm:text-5xl">{name}</h3><p className="mt-3 max-w-lg text-lg leading-8">{text}</p></motion.div></AnimatePresence></div>
          <Slider label="Minutes into the visit" min={0} max={150} step={5} value={minute} onChange={setMinute} labelClassName="text-background!" /><ol className="mt-6 flex flex-wrap gap-2">{VISIT.map(([start, title], index) => <li key={title}><button type="button" aria-pressed={step === index} onClick={() => setMinute(start)} className={`min-h-10 cursor-pointer rounded-full px-4 text-sm font-semibold ${press} focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-background ${step === index ? "bg-background text-foreground" : "bg-background/15"}`}>{title}</button></li>)}</ol></div>
      </div>
    </div></div></section>
  );
}

function Products() {
  const [scent, setScent] = useState("Lemon");
  const [colour, text] = SCENTS[scent];
  return (
    <section className={`${wrap} py-16 lg:py-24`}><div className="grid gap-4 lg:grid-cols-3">
      <Reveal className="flex flex-col justify-between rounded-[2rem] bg-card p-6 sm:p-8 lg:col-span-2 lg:flex-row lg:gap-10"><div className="max-w-sm"><h2 className="text-3xl font-bold tracking-tight sm:text-4xl">What should it smell like?</h2><Picks className="mt-6" label="Scent" value={scent} onChange={setScent} options={Object.keys(SCENTS)} off="bg-muted text-foreground" /><p aria-live="polite" className="mt-5 min-h-14 text-lg leading-7 text-secondary">{text}</p></div>
        <svg aria-hidden="true" viewBox="0 0 200 240" className="mx-auto h-64 text-foreground"><path d="M70 70h50v24c22 8 34 24 34 48v66c0 12-8 20-20 20H56c-12 0-20-8-20-20v-66c0-24 12-40 34-48Z" fill="none" stroke="currentColor" strokeWidth="6" strokeLinejoin="round" /><motion.path animate={{ fill: colour }} initial={false} transition={{ duration: 0.5 }} d="M42 150c20-12 40 10 60 0s30-10 46 0v58c0 8-6 14-14 14H56c-8 0-14-6-14-14Z" /><path d="M76 70V44h38l22 8M76 44l-22-8 60-14 22 6-22 16" fill="none" stroke="currentColor" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" /><AnimatePresence>{[0, 1, 2, 3].map((drop) => <motion.circle key={scent + drop} initial={{ cx: 142, cy: 38, r: 0, opacity: 1 }} animate={{ cx: 172 + (drop % 2) * 14, cy: 16 + drop * 15, r: 5, opacity: 0 }} transition={{ duration: 0.9, delay: drop * 0.06, ease: "easeOut" }} fill={colour} />)}</AnimatePresence></svg>
      </Reveal>
      <Reveal order={1} className="relative min-h-72 overflow-hidden rounded-[2rem]"><Photo name="clean-floor" tall alt="A vacuum cleaner on a wooden floor" className="absolute inset-0" /></Reveal>
      {[[Leaf, "Nothing harsh", "If we would not want it on our hands, it does not touch your table."], [Wind, "Windows open first", "Ten minutes of fresh air does more than any spray."], [Dog, "Safe for paws", "Floors are dry and safe before we leave."]].map(([Icon, name, line], order) => <Reveal key={name} order={order} className="rounded-[2rem] bg-muted p-6 sm:p-8"><Icon size={28} aria-hidden="true" className="text-primary" /><h3 className="mt-8 text-2xl font-bold tracking-tight">{name}</h3><p className="mt-2 leading-7 text-secondary">{line}</p></Reveal>)}
    </div></section>
  );
}

function People() {
  return (
    <section className="px-3"><div className="grid overflow-hidden rounded-[2.5rem] bg-card lg:grid-cols-2"><Photo name="clean-vac" tall alt="A man vacuuming a patterned rug" className="h-96 lg:h-auto" /><div className="p-6 py-12 sm:p-12 lg:py-24"><Reveal><h2 className={h2}>One person, not a new face each week</h2><p className="mt-5 max-w-lg text-lg leading-8 text-secondary">Your cleaner is employed by us, paid for holidays and sick days, and knows that the blue cup is not to be moved.</p></Reveal>
      <ul className="mt-8 space-y-3">{[["Employed, not rented", "A real contract and a fair wage from the first day."], ["Checked and insured", "References, a police check and insurance for your things."], ["You meet first", "Fifteen minutes and a coffee. If it does not fit, we send someone else."]].map(([name, line], order) => <Reveal as="li" key={name} order={order} from="right" className="flex gap-4 rounded-3xl bg-muted p-5"><span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><Check size={20} /></span><p><b className="block text-lg">{name}</b><span className="text-secondary">{line}</span></p></Reveal>)}</ul></div></div></section>
  );
}

function Area() {
  const [code, setCode] = useState("");
  const [asked, setAsked] = useState(null);
  const day = asked && AREAS[asked.slice(0, 2)];
  return (
    <section className={`${wrap} py-16 lg:py-24`}><Reveal className="grid items-center gap-8 rounded-[2.5rem] bg-primary p-6 text-primary-foreground sm:p-12 lg:grid-cols-2"><div><h2 className={h2}>Do we come to you?</h2><p className="mt-4 text-lg leading-8">Type your postcode. We drive one district a day, so nobody sits in traffic.</p></div>
      <div><form onSubmit={(event) => { event.preventDefault(); setAsked(code.trim()); }} className="flex items-end gap-2 rounded-[1.75rem] bg-background p-3 text-foreground"><div className="flex-1"><Input label="Postcode, five digits" inputMode="numeric" pattern="[0-9]{5}" maxLength={5} required value={code} onChange={(event) => { setCode(event.target.value); setAsked(null); }} inputClassName="h-12 rounded-2xl!" placeholder="12047" /></div><Button type="submit" className="h-12 rounded-full px-6">Check</Button></form>
        <p role="status" className="mt-4 flex min-h-8 items-center gap-2 text-lg font-semibold">{asked && <motion.span key={asked} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2">{day ? <Truck size={20} aria-hidden="true" /> : <MapPin size={20} aria-hidden="true" />}{day ? `Yes. We are near you every ${day}.` : "Not yet. Leave your number and we call when we are."}</motion.span>}</p></div>
    </Reveal></section>
  );
}

export default function Cleaning() {
  const [day, setDay] = useState("Tuesday");
  return (
    <Site font={font} light={["#0b6b80", "#ffffff", "#eef6f7", "#0c2329", "#44616a", "#dcebee", "#ffffff", "#c5dade"]} dark={["#0d7e97", "#ffffff", "#071519", "#e6f4f7", "#a5c1c8", "#14292f", "#0f2127", "#26434b", "#5fd0e6"]}>
      <header className="sticky top-3 z-40 mx-3"><div className="mx-auto flex h-16 max-w-7xl items-center justify-between rounded-full bg-card pl-5 pr-2"><a href="#top" className={`flex items-center gap-2 rounded-full text-xl font-bold tracking-tight ${focus}`}><Droplets size={24} aria-hidden="true" className="text-primary" />Tidewell</a><NavLinks links={LINKS} /><div className="flex items-center gap-1"><Go className="min-h-12 px-5 text-sm max-sm:hidden">Book a visit</Go><Menu links={LINKS} action="Book a visit" /></div></div></header>
      <main>
        <section className={`${wrap} grid items-center gap-10 pb-16 pt-10 lg:grid-cols-[1fr_1.15fr] lg:gap-14 lg:pb-24 lg:pt-16`}>
          <div><h1 className="text-balance text-6xl font-bold leading-[0.92] tracking-[-0.05em] sm:text-7xl xl:text-8xl">Weekly home cleaning</h1><p className="mt-6 max-w-md text-lg leading-8 text-secondary">The same careful person, every week or two, from {euro(43)} a visit. Pull the squeegee to see what they do.</p>
            <div className="mt-8 flex flex-wrap gap-3"><Go href="#price">See your price <ArrowRight size={18} aria-hidden="true" /></Go><Go href="tel:+4930000000" tone="plain"><Phone size={18} aria-hidden="true" />030 000 000</Go></div></div>
          <Wiper />
        </section>
        <section aria-label="Good to know" className="px-3"><ul className="mx-auto grid max-w-7xl gap-3 sm:grid-cols-2 lg:grid-cols-4">{[[CalendarCheck, "First visit within a week"], [KeyRound, "Keys kept without your address"], [Sparkles, "Not happy? We come back tomorrow"], [Clock, "Stop any time, two days ahead"]].map(([Icon, line], order) => <Reveal as="li" key={line} order={order} from="grow" className="flex items-center gap-4 rounded-3xl bg-muted p-5 font-semibold leading-6"><Icon size={26} aria-hidden="true" className="shrink-0 text-primary" />{line}</Reveal>)}</ul></section>
        <Services />
        <Rooms />
        <Price />
        <Visit />
        <Products />
        <People />
        <Area />
        <section id="questions" className={`${wrap} grid gap-10 pb-16 lg:grid-cols-[1fr_1.6fr] lg:pb-24`}><Reveal><h2 className={`${h2} lg:sticky lg:top-28`}>Things people ask at the door</h2></Reveal><Faq items={FAQ} /></section>
        <section id="contact" className="px-3 pb-3"><div className="grid gap-3 lg:grid-cols-[1fr_1.2fr]"><div className="relative min-h-80 overflow-hidden rounded-[2.5rem]"><Photo name="clean-room" alt="A tidy living room with warm wooden shelves" className="absolute inset-0" /><div className="absolute inset-x-4 bottom-4 rounded-[2rem] bg-primary p-6 text-primary-foreground sm:p-8"><h2 className="text-4xl font-bold leading-none tracking-[-0.04em] sm:text-5xl">Which day suits you?</h2><p className="mt-3">We call back within one working day to fix the hour.</p></div></div>
          <div className="rounded-[2.5rem] bg-card p-6 sm:p-12"><Ask button={`Ask for a ${day}`} done={`We have noted ${day} and will call you within one working day.`} text="Pets, stairs, a door that sticks?" extra={<div className="sm:col-span-2"><p className="mb-2 text-sm font-medium">Day</p><Picks label="Day" value={day} onChange={setDay} options={["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]} off="bg-muted text-foreground" chip="min-h-11 rounded-2xl px-4 text-sm font-semibold" /></div>} /></div></div></section>
      </main>
      <footer className="p-3 pt-0"><div className="rounded-[2.5rem] bg-foreground p-6 text-background sm:p-12"><div className="flex flex-wrap justify-between gap-10"><div><p className="text-3xl font-bold tracking-tight">Tidewell</p><p className="mt-2 max-w-xs">Home and office cleaning in Berlin. A sample site with sample prices.</p></div><nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-1">{LINKS.map(([label, href]) => <a key={href} href={href} className="flex min-h-9 items-center font-semibold underline-offset-4 hover:underline">{label}</a>)}</nav><address className="not-italic leading-8">Uferweg 8, 10999 Berlin<br /><a href="mailto:hello@tidewell.example" className="font-semibold underline underline-offset-4">hello@tidewell.example</a><br />Monday to Friday, 7 to 18</address></div><p aria-hidden="true" className="mt-10 text-center text-[17vw] font-bold leading-[0.75] tracking-[-0.07em] text-background">Tidewell</p></div></footer>
    </Site>
  );
}
