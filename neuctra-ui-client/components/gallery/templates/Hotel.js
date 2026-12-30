"use client";

import { useState } from "react";
import { Red_Hat_Display } from "next/font/google";
import { AnimatePresence, motion } from "framer-motion";
import { DatePicker, Slider } from "@neuctra/ui";
import { ArrowLeft, ArrowRight, Check, Minus, Plus } from "lucide-react";
import { Ask, EASE, euro, Faq, focus, Go, Menu, Num, Photo, Picks, press, Reveal, Site, SPRING, Swap, wrap } from "./siteKit";

const font = Red_Hat_Display({ subsets: ["latin"], display: "swap", preload: false });
const LINKS = [["Rooms", "#rooms"], ["A day here", "#day"], ["Your stay", "#stay"], ["Getting here", "#way"], ["Questions", "#questions"]];
// A link whose line is drawn from the left.
const line = `inline-flex min-h-11 items-center bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-[position:0_78%] bg-no-repeat font-semibold transition-[background-size] duration-500 ease-out hover:bg-[length:100%_2px] motion-reduce:transition-none ${focus}`;
const h2 = "text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-6xl";

// Each room: price a night, size, most guests, photo, alt text, what it is like, what is in it.
const ROOMS = {
  "Harbour twin": [118, 22, 2, "hotel-twin", "Two beds under a wooden headboard, with a balcony door open to the sea", "Two proper beds and a balcony just big enough for two chairs and a pot of coffee.", ["Two single beds", "Small balcony", "Kettle and cups"]],
  "Garden double": [134, 24, 2, "hotel-double", "A wide bed next to a glass door with white curtains", "On the quiet side. You hear the garden in the morning, not the harbour at night.", ["Double bed", "Door to the garden", "Writing desk"]],
  "Bay room": [168, 28, 3, "hotel-bay", "A bright room with a white chair in front of a balcony over a turquoise bay", "The bay fills the whole window. Most guests ask for this one when they come back.", ["King size bed", "Balcony on the bay", "Room for a cot"]],
  "Corner room": [189, 34, 3, "hotel-corner", "A blue bed and a yellow chair in front of tall windows", "Glass on two sides. The sun comes in at breakfast and leaves after dinner.", ["King size bed", "Two balconies", "Bath and shower"]],
  "Sea suite": [246, 52, 4, "hotel-suite", "A green sofa in front of a wall of glass with the sea behind it", "A bedroom, a living room and one long window with nothing but water in it.", ["Bedroom and sofa bed", "Long terrace", "Late breakfast in the room"]],
};
const DAY = [[7, "hotel-boat", "A man rowing a blue boat over a calm sea", "Row out", "The blue boat is by the steps. Take it, bring it back."], [9, "hotel-pastries", "Croissants, biscuits, oranges and a coffee on a cloth", "Breakfast by the window", "Bread from the village, eggs how you like them. Until eleven."], [13, "hotel-terrace", "White terraces with small round tables high above the sea", "Lunch on the terrace", "Soup, fish, something cold. The top table has the shade."], [16, "hotel-sauna", "A wooden bucket on the bench of a bright sauna", "Sauna, then the sea", "Hot at four every day. The ladder into the water is ten steps away."], [19, "hotel-dusk", "Evening light between dark clouds over the sea", "The light goes", "Nothing to do. That is why most people come."], [21, "hotel-lounge", "Leather sofas along a wall with an open fire", "By the fire", "Board games, a bar that trusts you, and a fire until midnight."]];
// Extras: price, how it is counted, text.
const EXTRAS = { Breakfast: [16, "guest and night", "Warm bread, eggs, fruit and good coffee"], Sauna: [12, "guest", "As often as you like during your stay"], "Three-course dinner": [42, "guest", "One evening, whatever the boats brought in"], "Your dog": [15, "night", "A bed, a bowl and a towel for sandy feet"], "Late check-out": [25, "stay", "Keep the room until three"] };
const WAYS = { Train: ["2 h 40 from the city", ["Take the coast line to Saltrow, it is the last stop.", "Tell us your train. We wait at the station with the car.", "Four minutes later you are at the desk."]], Car: ["Free parking for every room", ["Leave the motorway at exit 14 and follow the sea.", "The last road is narrow. Let the bus go first.", "Park under the pines, two chargers are free to use."]], Ferry: ["Three boats a day, May to September", ["Get on at the old pier, the crossing takes an hour.", "Sit on the left side for the cliffs.", "The hotel is the white house above the jetty."]] };
const FAQ = [["When can I get into the room?", "From three in the afternoon. Come earlier if you like: we keep your bags and you can already swim."], ["What if my plans change?", "Cancel for free until seven days before. After that you pay the first night, not all of them."], ["Do children pay?", "Under six they stay for free in your room. We have cots, high chairs and a box of toys for rainy days."], ["Is the sea warm enough to swim?", "From June to September, yes. The rest of the year people do it anyway and go straight to the sauna."], ["Can we book the whole house?", "Yes, from October to April. Fourteen rooms, the kitchen and the terrace are yours."]];

function count(extra, nights, guests) {
  const [price, per] = EXTRAS[extra];
  return price * (per.includes("guest") ? guests : 1) * (per.includes("night") ? nights : 1);
}

function Step({ label, value, unit, min = 1, max, onChange }) {
  const button = `grid size-11 cursor-pointer place-items-center rounded-full bg-muted disabled:cursor-not-allowed disabled:opacity-40 ${press} ${focus}`;
  return <div role="group" aria-label={label} className="flex items-center justify-between gap-2"><button type="button" aria-label={`Fewer ${unit}s`} disabled={value <= min} onClick={() => onChange(value - 1)} className={button}><Minus size={17} aria-hidden="true" /></button><span aria-live="polite" className="whitespace-nowrap font-semibold tabular-nums">{value} {unit}{value > 1 ? "s" : ""}</span><button type="button" aria-label={`More ${unit}s`} disabled={value >= max} onClick={() => onChange(value + 1)} className={button}><Plus size={17} aria-hidden="true" /></button></div>;
}

function Hero({ stay, change, nightly }) {
  return (
    <section className="px-4 pt-4 sm:px-6"><div className="mx-auto max-w-[77rem] lg:relative">
      <div className="relative h-[17rem] overflow-hidden rounded-[2rem] sm:h-[24rem] sm:rounded-[2.5rem] lg:h-[min(calc(100svh-7rem),46rem)] lg:min-h-[34rem]"><img src="/gallery/photos/hotel-terrace.webp" alt="White hotel terraces with small tables above a dark blue sea" width={1800} height={1200} fetchPriority="high" className="size-full object-cover" />
        <h1 className="absolute bottom-0 left-0 max-w-[13ch] rounded-tr-[2rem] bg-background pb-1 pr-6 pt-4 text-[clamp(2.4rem,5.4vw,5rem)] font-semibold leading-[0.95] tracking-[-0.045em] sm:rounded-tr-[2.5rem] sm:pr-10 sm:pt-6">A small hotel above the sea</h1></div>
      <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.15, ease: EASE }} className="mt-3 rounded-[2rem] bg-card p-4 sm:p-5 lg:absolute lg:right-5 lg:top-5 lg:mt-0 lg:w-[23rem] lg:p-6">
        <p className="text-2xl font-semibold tracking-[-0.03em] max-lg:hidden">When do you want to come?</p>
        <div className="grid gap-3 sm:max-lg:grid-cols-3 lg:mt-5"><DatePicker value={stay.arrive} onChange={(arrive) => change({ arrive })} placeholder="Choose your first day" calendarProps={{ minDate: new Date() }} size="lg" className="h-12 rounded-2xl" />
          <div className="grid grid-cols-2 gap-4 max-[379px]:grid-cols-1 sm:max-lg:contents lg:grid-cols-1 lg:gap-3"><Step label="Nights" unit="night" max={14} value={stay.nights} onChange={(nights) => change({ nights })} /><Step label="Guests" unit="guest" max={ROOMS[stay.room][2]} value={stay.guests} onChange={(guests) => change({ guests })} /></div></div>
        <div className="my-5 max-lg:hidden"><p className="mb-2 text-sm font-semibold">Room</p><Picks label="Room" value={stay.room} onChange={(room) => change({ room })} options={Object.keys(ROOMS)} chip="min-h-10 rounded-full px-4 text-sm font-semibold" off="bg-muted text-foreground" /></div>
        <div className="mt-3 flex items-end justify-between gap-3 lg:mt-0"><p><span className="block text-4xl font-semibold tracking-[-0.04em]"><Num value={nightly * stay.nights} format={euro} /></span><span className="text-sm text-secondary">{stay.room}, all nights</span></p><Go href="#stay" className="min-h-12 px-5">See the stay <ArrowRight size={18} aria-hidden="true" /></Go></div>
      </motion.div></div></section>
  );
}

/** One room at a time, with the others waiting on the right. Choosing one here changes the price everywhere. */
function Rooms({ stay, change }) {
  const names = Object.keys(ROOMS);
  const at = names.indexOf(stay.room);
  const [price, size, most, photo, alt, text, inside] = ROOMS[stay.room];
  const go = (step) => change({ room: names[(at + step + names.length) % names.length] });
  const arrow = `grid size-13 cursor-pointer place-items-center rounded-full bg-card ${press} ${focus}`;
  return (
    <section id="rooms" className={`${wrap} py-16 lg:py-24`}><Reveal className="flex items-end justify-between gap-6"><h2 className={h2}>Fourteen rooms, five kinds</h2><div className="flex gap-2 max-sm:hidden"><button type="button" aria-label="Room before" onClick={() => go(-1)} className={arrow}><ArrowLeft size={20} aria-hidden="true" /></button><button type="button" aria-label="Next room" onClick={() => go(1)} className={arrow}><ArrowRight size={20} aria-hidden="true" /></button></div></Reveal>
      <div className="mt-10 grid gap-3 lg:grid-cols-[1.35fr_1fr]"><Swap name={photo} alt={alt} className="h-80 rounded-[2rem] sm:h-[30rem] sm:rounded-[2.5rem] lg:h-auto" />
        <div className="flex flex-col justify-between gap-8 rounded-[2rem] bg-card p-6 sm:rounded-[2.5rem] sm:p-9"><div aria-live="polite" className="min-h-72"><motion.div key={stay.room} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE }}><div className="flex flex-wrap items-baseline justify-between gap-x-4"><h3 className="text-4xl font-semibold tracking-[-0.04em]">{stay.room}</h3><p className="text-xl font-semibold">{euro(price)} <span className="text-base font-medium text-secondary">a night</span></p></div><p className="mt-4 text-lg leading-7 text-secondary">{text}</p><ul className="mt-6 grid gap-2.5 text-lg font-medium">{[`${size} square metres, up to ${most} guests`, ...inside].map((line) => <li key={line} className="flex items-center gap-3"><Check size={19} aria-hidden="true" className="shrink-0" />{line}</li>)}</ul></motion.div></div>
          <Go href="#stay" className="self-start">Take this room</Go></div></div>
      <ul className="mt-3 grid grid-cols-5 gap-2 sm:gap-3">{names.map((name) => <li key={name}><button type="button" aria-pressed={stay.room === name} aria-label={name} onClick={() => change({ room: name })} className={`group relative block h-16 w-full cursor-pointer overflow-hidden rounded-2xl sm:h-32 sm:rounded-[1.5rem] ${focus}`}><img src={`/gallery/photos/${ROOMS[name][3]}.webp`} alt="" loading="lazy" className={`size-full object-cover transition duration-700 ease-out group-hover:scale-105 motion-reduce:transform-none ${stay.room === name ? "" : "opacity-60 group-hover:opacity-100"}`} />{stay.room === name && <motion.span layoutId="room" transition={SPRING} aria-hidden="true" className="absolute inset-0 rounded-2xl border-4 border-primary sm:rounded-[1.5rem]" />}</button></li>)}</ul></section>
  );
}

/** Pull the hour and the photo follows. */
function Day() {
  const [hour, setHour] = useState(7);
  const [, photo, alt, title, text] = DAY.findLast(([from]) => hour >= from);
  return (
    <section id="day" className="px-4 sm:px-6"><div className="mx-auto max-w-[77rem] rounded-[2.5rem] bg-[#12283d] p-3 text-white"><div className="grid gap-3 lg:grid-cols-[1fr_1.25fr]"><div className="flex flex-col justify-between gap-10 px-3 py-7 sm:px-8 sm:py-10"><h2 className={h2}>What time is it?</h2>
      <div><p aria-hidden="true" className="text-[clamp(5rem,11vw,10rem)] font-semibold leading-[0.8] tracking-[-0.07em] tabular-nums">{hour}:00</p><div aria-live="polite" className="mt-7 min-h-28"><motion.div key={title} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}><h3 className="text-2xl font-semibold tracking-[-0.03em]">{title}</h3><p className="mt-1 max-w-md text-lg leading-7">{text}</p></motion.div></div></div>
      <div className="[--color-foreground:#fff] [--color-muted-foreground:#fff] [--color-secondary:#fff] [--foreground:#fff] [--muted:#38516a] [--muted-foreground:#fff] [--primary:#fff]"><Slider label="Pull through the day" min={7} max={23} step={1} value={hour} onChange={setHour} size="lg" formatValue={(value) => `${value}:00`} /></div></div>
      <Swap name={photo} alt={alt} className="h-96 rounded-[2rem] lg:h-[40rem]" /></div></div></section>
  );
}

function Stay({ stay, change, nightly, total }) {
  const toggle = (name) => change({ extras: stay.extras.includes(name) ? stay.extras.filter((item) => item !== name) : [...stay.extras, name] });
  return (
    <section id="stay" className={`${wrap} grid gap-10 py-16 lg:grid-cols-[1.35fr_1fr] lg:gap-16 lg:py-24`}><div><h2 className={h2}>Add what you want</h2><ul className="mt-9 divide-y divide-border border-y border-border">{Object.entries(EXTRAS).map(([name, [price, per, text]]) => {
      const on = stay.extras.includes(name);
      return <li key={name}><button type="button" aria-pressed={on} onClick={() => toggle(name)} className={`group flex w-full cursor-pointer items-center gap-5 rounded-2xl py-5 text-left ${focus}`}><span aria-hidden="true" className={`grid size-12 shrink-0 place-items-center rounded-full transition-colors duration-300 ${on ? "bg-primary text-primary-foreground" : "bg-card group-hover:bg-muted"}`}><motion.span animate={{ rotate: on ? 0 : -90 }} transition={SPRING}>{on ? <Check size={20} /> : <Plus size={20} />}</motion.span></span><span className="flex-1"><b className="block text-xl font-semibold tracking-[-0.02em] sm:text-2xl">{name}</b><span className="text-secondary">{text}</span></span><span className="text-right font-semibold"><span className="block text-xl">{euro(price)}</span><span className="block max-w-24 text-sm font-medium leading-4 text-secondary">per {per}</span></span></button></li>;
    })}</ul></div>
      <div className="self-start rounded-[2.5rem] bg-card p-6 sm:p-9 lg:sticky lg:top-28"><h3 className="text-3xl font-semibold tracking-[-0.035em]">Your stay</h3><p className="mt-1 text-lg text-secondary">{stay.arrive ? `From ${stay.arrive.toLocaleDateString("en-GB", { day: "numeric", month: "long" })}` : "No date yet"}, {stay.guests} {stay.guests > 1 ? "guests" : "guest"}</p>
        <ul className="mt-6 text-lg"><li className="flex justify-between gap-4 py-2 font-medium"><span>{stay.room}, {stay.nights} {stay.nights > 1 ? "nights" : "night"}</span><span className="tabular-nums">{euro(nightly * stay.nights)}</span></li><AnimatePresence initial={false}>{stay.extras.map((name) => <motion.li key={name} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }} className="overflow-hidden"><span className="flex justify-between gap-4 py-2 font-medium"><span>{name}</span><span className="tabular-nums">{euro(count(name, stay.nights, stay.guests))}</span></span></motion.li>)}</AnimatePresence></ul>
        <p className="mt-5 border-t border-border pt-6 text-6xl font-semibold tracking-[-0.055em] sm:text-7xl"><Num value={total} format={euro} /></p><p className="mt-2 text-secondary">Taxes are in. You pay when you leave.</p><Go className="mt-7 w-full">Ask for these dates</Go></div></section>
  );
}

function Way() {
  const [by, setBy] = useState("Train");
  const [note, steps] = WAYS[by];
  return (
    <section id="way" className="px-4 sm:px-6"><div className="mx-auto grid max-w-[77rem] gap-3 lg:grid-cols-[1fr_1.4fr]"><Photo name="hotel-cliff" tall alt="A white house on a rock above breaking waves" className="h-96 rounded-[2.5rem] lg:h-[42rem]" /><div className="flex flex-col justify-between gap-10 rounded-[2.5rem] bg-card p-6 sm:p-12"><div><h2 className={h2}>The last house on the road</h2><Picks className="mt-8" label="How you travel" value={by} onChange={setBy} options={Object.keys(WAYS)} off="bg-background text-foreground" /></div>
      <div aria-live="polite" className="lg:min-h-80"><AnimatePresence mode="wait" initial={false}><motion.div key={by} exit={{ opacity: 0, transition: { duration: 0.15 } }}><p className="text-2xl font-semibold tracking-[-0.03em]">{note}</p><ol className="mt-5 grid gap-2">{steps.map((step, index) => <motion.li key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: index * 0.09, ease: EASE }} className="flex items-center gap-5 rounded-3xl bg-background p-5 text-lg leading-6"><b className="w-6 shrink-0 text-3xl font-semibold tracking-tight">{index + 1}</b>{step}</motion.li>)}</ol></motion.div></AnimatePresence></div></div></div></section>
  );
}

export default function Hotel() {
  const [stay, setStay] = useState({ arrive: null, nights: 3, guests: 2, room: "Bay room", extras: ["Breakfast"] });
  const change = (part) => setStay((now) => { const next = { ...now, ...part }; return { ...next, guests: Math.min(next.guests, ROOMS[next.room][2]) }; });
  const nightly = ROOMS[stay.room][0];
  const total = stay.extras.reduce((sum, name) => sum + count(name, stay.nights, stay.guests), nightly * stay.nights);
  const plan = { stay, change, nightly, total };
  return (
    <Site font={font} light={["#17405f", "#ffffff", "#ffffff", "#10222f", "#4c5f6d", "#e2eaef", "#eff4f7", "#cfdbe3"]} dark={["#2b78b2", "#ffffff", "#0b151c", "#eef4f8", "#adbdc8", "#21333f", "#14222c", "#33475a", "#a9d3ee"]}>
      <header className="sticky top-0 z-40 border-b border-border bg-background"><div className={`${wrap} grid h-20 grid-cols-[1fr_auto_1fr] items-center`}><div className="flex"><Menu side="left" links={LINKS} action="Book a room" className="-ml-2" /><nav aria-label="Main" className="hidden gap-7 lg:flex">{LINKS.slice(0, 3).map(([label, href]) => <a key={href} href={href} className={line}>{label}</a>)}</nav></div><a href="#top" className={`rounded-xl text-center text-[1.75rem] font-semibold leading-none tracking-[-0.03em] sm:text-4xl ${focus}`}>Saltrow</a><div className="flex items-center justify-end gap-7"><a href="#way" className={`${line} max-lg:hidden`}>Getting here</a><a href="#stay" className={`${line} font-bold`}>Book<span className="max-sm:hidden">&nbsp;a room</span></a></div></div></header>
      <main>
        <Hero {...plan} />
        <Rooms {...plan} />
        <Day />
        <Stay {...plan} />
        <Way />
        <section id="questions" className={`${wrap} py-16 lg:py-24`}><Reveal><h2 className={`${h2} text-center`}>Before you pack</h2></Reveal><Faq items={FAQ} className="mx-auto mt-10 max-w-4xl" /></section>
        <section id="contact" className="px-4 pb-4 sm:px-6"><div className="mx-auto grid max-w-[77rem] gap-3 lg:grid-cols-[1fr_1.2fr]"><div className="relative min-h-80 overflow-hidden rounded-[2.5rem]"><Photo name="hotel-fire" tall alt="A high lounge with a stone fireplace and wooden beams" className="absolute inset-0" /></div><div className="rounded-[2.5rem] bg-card p-6 sm:p-12"><h2 className={h2}>Ask for a room</h2><p className="mb-8 mt-4 text-lg leading-7 text-secondary">{stay.room}, {stay.nights} {stay.nights > 1 ? "nights" : "night"}, {euro(total)} in all. We answer the same day.</p><Ask button="Send the request" done={`We check the ${stay.room.toLowerCase()} for your ${stay.nights} ${stay.nights > 1 ? "nights" : "night"} and write back today.`} text="Allergies, a birthday, a late train?" /></div></div></section>
      </main>
      <footer className="relative mt-12 bg-[#12283d] lg:mt-20"><Photo name="hotel-dusk" alt="Evening light over a calm sea" className="h-[22rem] sm:h-[34rem]" /><div className="relative z-10 px-4 pb-4 sm:px-6 sm:pb-6 lg:absolute lg:inset-x-0 lg:bottom-0"><div className="mx-auto -mt-20 grid max-w-[77rem] gap-8 rounded-[2rem] bg-background p-6 sm:grid-cols-2 sm:p-10 lg:mt-0 lg:grid-cols-[1.4fr_1fr_1fr_auto]"><address className="text-lg not-italic leading-7"><b className="block text-2xl font-semibold tracking-[-0.03em]">Saltrow Hotel</b>Cliff Road 1, Saltrow<br /><a href="mailto:hello@saltrow.example" className="font-semibold underline underline-offset-4">hello@saltrow.example</a></address>{[["Arrive", "From 15:00", "Bags any time"], ["Leave", "Until 11:00", "Later for 25 euros"]].map(([label, time, note]) => <p key={label}><span className="text-secondary">{label}</span><b className="block text-2xl font-semibold tracking-[-0.03em]">{time}</b>{note}</p>)}<nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 lg:grid-cols-1">{LINKS.map(([label, href]) => <a key={href} href={href} className={`${line} min-h-8!`}>{label}</a>)}</nav><p className="text-sm text-secondary sm:col-span-full">A sample site with sample prices.</p></div></div></footer>
    </Site>
  );
}
