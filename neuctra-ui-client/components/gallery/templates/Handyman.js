"use client";

import { useRef, useState } from "react";
import { Archivo } from "next/font/google";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { Slider } from "@neuctra/ui";
import { ArrowRight, Check, Clock, DoorOpen, Drill, Droplet, Hammer, Lightbulb, Paintbrush, PaintRoller, Phone, Plug, Ruler, ShieldCheck, Shovel, Thermometer, ThumbsUp, Truck, Wrench, X } from "lucide-react";
import { Ask, EASE, euro, Faq, focus, Go, Menu, NavLinks, Num, Photo, Picks, Reveal, Site, SPRING, wrap } from "./siteKit";

const font = Archivo({ subsets: ["latin"], display: "swap", axes: ["wdth"] });
const LINKS = [["The house", "#house"], ["Jobs", "#jobs"], ["What it costs", "#cost"], ["Try it first", "#yourself"], ["Questions", "#questions"]];
const h2 = "text-balance text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.02em] [font-stretch:115%] sm:text-6xl";
const YELLOW = "bg-[#ffc400] text-[#141414]";

// Each spot: [x, y] in the drawing, minutes, what to say.
const SPOTS = [
  ["Tap", [196, 252], Droplet, 35, "It drips", "A new washer, a clean seat, a dry sink."],
  ["Light", [402, 118], Lightbulb, 40, "It flickers", "Often the switch, not the lamp. We check both."],
  ["Heating", [520, 262], Thermometer, 60, "It stays cold", "Air out, valve free, pressure right."],
  ["Door", [330, 262], DoorOpen, 30, "It sticks", "Two millimetres off the bottom, oil on the hinges."],
  ["Wall", [240, 118], Paintbrush, 90, "It has a hole", "Fill, sand, paint. You will not find it again."],
  ["Socket", [470, 176], Plug, 45, "It is loose", "Please do not use it until we have been."],
];
const JOBS = [[Droplet, "Water", "Taps, drains, toilets, washing machines", "from €50"], [Plug, "Power", "Sockets, lamps, ovens, doorbells", "from €60"], [Paintbrush, "Walls", "Holes, paint, wallpaper, tiles", "from €50"], [Hammer, "Wood", "Shelves, doors, floors, kitchens", "from €50"], [Thermometer, "Heat", "Radiators, valves, thermostats", "from €60"], [Shovel, "Outside", "Fences, gutters, garden sheds", "from €50"]];
const SOON = { Tonight: ["Water on the floor or no power", "Within 2 hours", 1.8, "Turn off the main tap or the main switch first. Call us, do not write."], "This week": ["It works, but not well", "Within 3 days", 1, "The normal way. You get a time window of one hour, not half a day."], "Some day": ["It has been like that for years", "Within 3 weeks", 0.85, "Collect five small jobs. We do them in one morning and it costs less."] };
const SELF = [["The drain is slow", "Hot water, two spoons of baking soda, half a glass of vinegar. Wait ten minutes, rinse. Works two times out of three.", "Still slow after two tries"], ["The radiator gurgles", "Turn the small valve with the key until water comes, then close it. Hold a cloth under it.", "The pressure drops again next day"], ["The fuse keeps falling", "Unplug everything in the room. Switch the fuse on. Plug in one thing after the other.", "It falls with nothing plugged in"], ["The door squeaks", "Rub a pencil along the hinge pin. Graphite is better than oil and does not drip.", "The door also scrapes the floor"]];
const TOOLS = [["Drill", "fix-drill", "A man drilling into a pale piece of wood", "Two batteries, always one full.", Drill], ["Tester", "fix-breaker", "An electrician working at an open fuse box", "Before we touch anything, we measure.", Plug], ["Roller", "fix-roller", "A man in a cap painting a wall with a long roller", "Long handle, no ladder marks.", PaintRoller], ["Tape", "fix-paint", "A man painting a white wall behind blue tape", "Blue tape, straight lines.", Ruler]];
const FAQ = [["Do you come for one small thing?", "Yes. One loose screw is a job. The first half hour is the smallest amount we write down."], ["Is the drive included?", "Inside the ring road, yes. Outside it is a flat 15 euros, both ways."], ["Who buys the material?", "We carry the usual parts and charge what they cost us. You see the receipt."], ["What if you cannot fix it?", "Then you pay for the time until we knew, half an hour at most, and we tell you who can."], ["Do I get a guarantee?", "Two years on our work. If the same thing breaks, the same person comes back for nothing."], ["Are you allowed to do electrics?", "Our electricians are. The others will not touch a wire, however much you ask."]];

/** A house cut open. Press what is broken. */
function House() {
  const [name, setName] = useState("Tap");
  const [, , Icon, minutes, says, text] = SPOTS.find(([spot]) => spot === name);
  return (
    <div id="house" className="relative rounded-[2.5rem] bg-[#fff3c4] p-3 text-[#141414] sm:p-6">
      <div className="relative"><svg aria-hidden="true" viewBox="0 0 640 380" className="w-full" fill="none" stroke="#141414" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M80 340V150L320 24l240 126v190Z" fill="#fff" /><path d="M56 162 320 22l264 140" /><path d="M98 200H542M300 200V340M452 200V340M300 60V200" /><path d="M470 96V52h34v62" fill="#ffc400" />
        {/* kitchen */}<path d="M112 278h150v60H112ZM112 278v-6h150v6M186 278v60" fill="#fff" /><motion.path animate={{ stroke: name === "Tap" ? "#d97706" : "#141414" }} d="M196 272v-24q0-14 14-14t14 14v6" /><AnimatePresence>{name === "Tap" && [0, 1, 2].map((drop) => <motion.circle key={drop} cx="224" r="4" fill="#0ea5e9" stroke="none" initial={{ cy: 256, opacity: 0 }} animate={{ cy: [256, 272], opacity: [1, 0] }} transition={{ duration: 0.7, delay: drop * 0.55, repeat: 1 }} />)}</AnimatePresence><path d="M120 218h44v30h-44Z" fill="#ffc400" />
        {/* bedroom wall */}<motion.path animate={{ fill: name === "Wall" ? "#ffc400" : "#ffffff" }} d="M226 104l18 8 10-12 6 20 14 8-20 6-4 16-12-14-18 4 8-18Z" strokeWidth="5" /><path d="M124 196v-30h84v30M124 176q0-14 14-14h56q14 0 14 14" fill="#fff" />
        {/* lamp */}<path d="M402 72v24" /><motion.path animate={{ fill: name === "Light" ? ["#ffc400", "#fff", "#ffc400", "#fff", "#ffc400"] : "#ffffff" }} transition={{ duration: 0.8 }} d="M378 128q0-32 24-32t24 32Z" /><path d="M342 196v-34h52v34M342 162v-20h52v20" fill="#fff" /><path d="M462 166h18v20h-18Z" fill="#fff" />
        {/* door */}<path d="M318 340v-104h58v104" fill="#fff" /><motion.path style={{ transformOrigin: "318px 288px" }} animate={{ scaleX: name === "Door" ? 0.62 : 1 }} transition={SPRING} d="M318 236h58v104h-58ZM364 290v4" fill="#ffc400" />
        {/* heating */}<motion.path animate={{ stroke: name === "Heating" ? "#d97706" : "#141414" }} d="M480 262h52v52h-52ZM494 262v52M508 262v52M520 262v52" fill="#fff" /><AnimatePresence>{name === "Heating" && [490, 506, 522].map((x, wave) => <motion.path key={x} d={`M${x} 250q-6-8 0-16t0-16`} stroke="#d97706" strokeWidth="4" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, delay: wave * 0.12 }} />)}</AnimatePresence>
        <path d="M20 340H620" />
      </svg>
        {SPOTS.map(([spot, [x, y]]) => <button key={spot} type="button" aria-pressed={spot === name} aria-label={spot} onClick={() => setName(spot)} style={{ left: `${x / 6.4}%`, top: `${y / 3.8}%` }} className="group absolute grid size-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full focus-visible:outline-3 focus-visible:outline-[#141414]"><span className={`grid place-items-center rounded-full border-[3px] border-white transition-all duration-300 ${spot === name ? "size-8 bg-[#ffc400]" : "size-5 bg-[#141414] group-hover:size-7"}`}>{spot === name && <Wrench size={15} aria-hidden="true" />}</span></button>)}
      </div>
      <div aria-live="polite" className="mt-2 overflow-hidden rounded-[1.75rem] bg-[#141414] text-white"><AnimatePresence mode="wait" initial={false}><motion.div key={name} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }} transition={{ duration: 0.22, ease: EASE }} className="flex flex-wrap items-center gap-4 p-5"><span aria-hidden="true" className={`grid size-12 place-items-center rounded-2xl ${YELLOW}`}><Icon size={24} /></span><p className="min-w-36 flex-1"><b className="block text-xl">{name}: {says.toLowerCase()}</b>{text}</p><p className="max-sm:w-full max-sm:pl-16 sm:text-right"><b className="text-2xl tabular-nums sm:block">{euro(20 + minutes)}</b> <span className="max-sm:ml-1">{minutes} minutes</span></p></motion.div></AnimatePresence></div>
    </div>
  );
}

function Cost() {
  const [minutes, setMinutes] = useState(60);
  const parts = Math.round(minutes * 0.28);
  const work = 20 + minutes;
  return (
    <section id="cost" className={`${wrap} py-16 lg:py-24`}><div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
      <Reveal className="flex flex-col justify-between gap-8 rounded-[2.5rem] bg-card p-6 sm:p-10"><div><h2 className={h2}>One euro a minute</h2><p className="mt-5 max-w-md text-lg leading-8 text-secondary">Plus 20 euros for coming. That is the whole price list. The clock starts at your door and stops when the floor is swept.</p></div><Slider label="How long could it take?" min={15} max={240} step={15} value={minutes} onChange={setMinutes} showValue formatValue={(value) => `${value} min`} /></Reveal>
      <Reveal order={1} className={`rounded-[2.5rem] p-6 sm:p-10 ${YELLOW}`}><p className="text-lg font-semibold">You pay about</p><p className="text-7xl font-extrabold tracking-[-0.05em] [font-stretch:115%] sm:text-9xl"><Num value={work + parts} format={euro} /></p>
        <ul className="mt-8 space-y-4">{[["Coming to you", 20], ["Work", minutes], ["Parts, roughly", parts]].map(([name, amount]) => <li key={name}><p className="flex justify-between font-semibold"><span>{name}</span><span className="tabular-nums">{euro(amount)}</span></p><div aria-hidden="true" className="mt-2 h-4 overflow-hidden rounded-full bg-[#141414]/15"><motion.div initial={false} animate={{ width: `${(amount / (work + parts)) * 100}%` }} transition={SPRING} className="h-full rounded-full bg-[#141414]" /></div></li>)}</ul></Reveal>
    </div></section>
  );
}

/** Photos that stack while the text beside them changes. */
function Tools() {
  return (
    <section className="px-3"><div className="rounded-[2.5rem] bg-[#141414] py-16 text-white lg:py-24"><div className={wrap}><Reveal className="flex flex-wrap items-end justify-between gap-6"><h2 className={`${h2} max-w-3xl`}>What is in the van</h2><p className="max-w-sm leading-7">Drawers with the parts that break most, so the job ends today and not after a trip to the shop.</p></Reveal>
      <ul className="mt-10 space-y-4">{TOOLS.map(([name, photo, alt, text, Icon], index) => <li key={name} style={{ top: `${5.5 + index * 1.5}rem` }} className="grid overflow-hidden rounded-[2rem] bg-white text-[#141414] md:sticky md:grid-cols-[1.4fr_1fr]"><Photo name={photo} alt={alt} tall={index > 1} className="h-72 md:h-[25rem]" /><div className="flex flex-col justify-between gap-8 p-6 sm:p-10"><Icon size={40} strokeWidth={1.6} aria-hidden="true" /><div><h3 className={h2}>{name}</h3><p className="mt-3 text-lg">{text}</p></div></div></li>)}</ul></div></div></section>
  );
}

function Soon() {
  const [when, setWhen] = useState("This week");
  const [sign, time, rate, text] = SOON[when];
  const angle = { Tonight: 68, "This week": 0, "Some day": -68 }[when];
  return (
    <section className={`${wrap} py-16 lg:py-24`}><div className="grid items-center gap-10 lg:grid-cols-2"><div><Reveal><h2 className={h2}>How bad is it?</h2></Reveal><Picks className="mt-8" label="How soon" value={when} onChange={setWhen} options={Object.keys(SOON)} /><div aria-live="polite" className="mt-8 min-h-48"><motion.div key={when} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35, ease: EASE }}><h3 className="text-3xl font-bold tracking-tight">{sign}</h3><p className="mt-3 max-w-lg text-lg leading-8 text-secondary">{text}</p><p className="mt-4 flex flex-wrap gap-2 font-semibold"><span className="flex items-center gap-2 rounded-full bg-muted px-4 py-2"><Clock size={17} aria-hidden="true" />{time}</span><span className="rounded-full bg-muted px-4 py-2">{rate === 1 ? "Normal price" : rate > 1 ? "80% more, nights included" : "15% less"}</span></p></motion.div></div></div>
      <Reveal from="grow" className="rounded-[2.5rem] bg-card p-6 sm:p-10"><svg aria-hidden="true" viewBox="0 0 320 190" className="w-full">{[["#7fb069", 180, 238], ["#ffc400", 242, 298], ["#e4572e", 302, 360]].map(([colour, from, to]) => { const point = (deg, radius = 130) => [160 + Math.cos((deg * Math.PI) / 180) * radius, 170 + Math.sin((deg * Math.PI) / 180) * radius].map((value) => value.toFixed(1)).join(" "); return <path key={colour} d={`M${point(from)}A130 130 0 0 1 ${point(to)}`} fill="none" stroke={colour} strokeWidth="26" strokeLinecap="butt" />; })}<motion.g initial={false} animate={{ rotate: angle }} transition={{ type: "spring", stiffness: 90, damping: 9 }} style={{ transformOrigin: "160px 170px" }}><path d="M152 170 160 62l8 108Z" fill="currentColor" /></motion.g><circle cx="160" cy="170" r="16" fill="currentColor" /></svg><p className="mt-4 text-center text-xl font-bold">{when}</p></Reveal></div></section>
  );
}

function Yourself() {
  const [flipped, setFlipped] = useState([]);
  return (
    <section id="yourself" className={`${wrap} pb-16 lg:pb-24`}><Reveal className="flex flex-wrap items-end justify-between gap-6"><h2 className={`${h2} max-w-3xl`}>Try this before you pay us</h2><p className="max-w-sm leading-7 text-secondary">We would rather come for something interesting. Turn a card over.</p></Reveal>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{SELF.map(([name, text, stop], index) => {
        const on = flipped.includes(index);
        return (
          <Reveal as="li" key={name} order={index} className="h-80 [perspective:1200px]">
            <button type="button" aria-expanded={on} onClick={() => setFlipped(on ? flipped.filter((item) => item !== index) : [...flipped, index])} className={`relative size-full cursor-pointer rounded-[2rem] text-left ${focus}`}>
              <motion.span initial={false} animate={{ rotateY: on ? 180 : 0 }} transition={{ duration: 0.6, ease: EASE }} className="block size-full [transform-style:preserve-3d]">
                <span aria-hidden={on} className="absolute inset-0 flex flex-col justify-between rounded-[2rem] bg-card p-6 [backface-visibility:hidden]"><span aria-hidden="true" className={`grid size-12 place-items-center rounded-2xl text-xl font-extrabold ${YELLOW}`}>{index + 1}</span><span className="text-3xl font-bold leading-tight tracking-tight">{name}</span></span>
                <span aria-hidden={!on} className="absolute inset-0 flex flex-col justify-between rounded-[2rem] bg-[#ffc400] p-6 text-[#141414] [backface-visibility:hidden] [transform:rotateY(180deg)]"><span className="font-medium leading-6">{text}</span><span className="flex gap-2 rounded-2xl bg-white p-3 text-sm font-semibold leading-5"><Phone size={16} aria-hidden="true" className="mt-0.5 shrink-0" />Call us: {stop.toLowerCase()}</span></span>
              </motion.span>
            </button>
          </Reveal>
        );
      })}</ul></section>
  );
}

/** The van drives along the road while the section passes. */
function Road() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0.1, 0.9], ["-10%", "85%"]);
  return (
    <section ref={ref} className="overflow-hidden py-6"><div className={wrap}><ol className="grid gap-3 sm:grid-cols-3">{[["You press what is broken", "Or call. A person picks up."], ["You get one hour", "Between nine and ten means between nine and ten."], ["We fix, sweep and leave", "You pay by card at the door."]].map(([name, text], order) => <Reveal as="li" key={name} order={order} className="rounded-[2rem] bg-muted p-6"><span aria-hidden="true" className="text-5xl font-extrabold [font-stretch:115%]">{order + 1}</span><h2 className="mt-6 text-2xl font-bold leading-tight tracking-tight">{name}</h2><p className="mt-2 text-secondary">{text}</p></Reveal>)}</ol></div>
      <div aria-hidden="true" className="relative mt-10 h-28"><div className="absolute inset-x-0 bottom-2 h-3 bg-foreground" /><motion.svg style={{ left: x }} viewBox="0 0 220 110" className="absolute bottom-4 h-24"><path d="M8 24q0-14 14-14h112v74H8Z" fill="#ffc400" /><path d="M134 32h36q8 0 12 7l18 27v18h-66Z" fill="#141414" /><path d="M146 42h22l14 22h-36Z" fill="#fff" />{[48, 164].map((cx) => <g key={cx}><circle cx={cx} cy="86" r="19" fill="#141414" /><circle cx={cx} cy="86" r="8" fill="#fff" /></g>)}<path d="m56 34 26 26M50 40l12-12M76 66l12-12" stroke="#141414" strokeWidth="8" strokeLinecap="round" /></motion.svg></div></section>
  );
}

export default function Handyman() {
  const [part, setPart] = useState("Morning");
  return (
    <Site font={font} light={["#141414", "#ffffff", "#f4f3ef", "#141414", "#55534c", "#e8e6de", "#ffffff", "#d8d5ca"]} dark={["#ffc400", "#141414", "#0e0e0d", "#f6f4ec", "#bdb9ac", "#252420", "#1a1917", "#3a3831"]}>
      <header className={`${wrap} sticky top-0 z-40 flex h-20 items-center justify-between rounded-b-[2rem] bg-background`}><a href="#top" className={`flex items-center gap-2.5 rounded-xl text-xl font-extrabold uppercase tracking-tight [font-stretch:115%] ${focus}`}><span aria-hidden="true" className={`grid size-10 place-items-center rounded-xl ${YELLOW}`}><Wrench size={20} /></span>Fixwright</a><NavLinks links={LINKS} /><div className="flex items-center gap-1"><Go href="tel:+4940000000" className="min-h-12 px-5 text-sm max-sm:hidden"><Phone size={16} aria-hidden="true" />040 000 000</Go><Menu links={LINKS} action="Book someone" /></div></header>
      <main>
        <section className={`${wrap} grid grid-cols-1 items-center gap-8 pb-16 pt-6 lg:grid-cols-[1fr_1.2fr] lg:gap-12 lg:pb-24`}><div><h1 className="text-balance text-[min(15vw,3.75rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.035em] [font-stretch:115%] sm:text-7xl xl:text-8xl">What is broken?</h1><p className="mt-6 max-w-md text-lg leading-8 text-secondary">Press it in the house. You see the time, the price and who comes. No forms, no waiting at home all day.</p><div className="mt-8 flex flex-wrap gap-3"><Go>Book someone <ArrowRight size={18} aria-hidden="true" /></Go><Go href="#yourself" tone="plain">Fix it myself</Go></div></div><House /></section>
        <Road />
        <section id="jobs" className={`${wrap} py-16 lg:py-24`}><Reveal><h2 className={h2}>Six trades, one number</h2></Reveal><ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{JOBS.map(([Icon, name, text, price], order) => <Reveal as="li" key={name} order={order % 3}><a href="#contact" className={`group flex h-52 flex-col sm:h-64 justify-between rounded-[2rem] bg-card p-6 transition-colors duration-300 hover:bg-[#ffc400] hover:text-[#141414] sm:p-8 ${focus}`}><span className="flex items-start justify-between"><Icon size={44} strokeWidth={1.6} aria-hidden="true" className="transition-transform duration-500 group-hover:-rotate-12 motion-reduce:transform-none" /><span className="rounded-full bg-muted px-4 py-1.5 font-semibold text-foreground">{price}</span></span><span><b className="block text-4xl font-extrabold uppercase tracking-tight [font-stretch:115%]">{name}</b>{text}</span></a></Reveal>)}</ul></section>
        <Tools />
        <Cost />
        <section className="px-3"><div className="relative overflow-hidden rounded-[2.5rem]"><Photo name="fix-breaker" alt="An electrician testing a fuse box" className="h-[40rem] lg:h-[44rem]" /><ul className="absolute inset-x-3 bottom-3 grid gap-3 sm:grid-cols-3">{[[ShieldCheck, "Two years", "If it breaks again, we come again. For nothing."], [ThumbsUp, "Trained people", "Electricians do electrics. Plumbers do water. Nobody guesses."], [Truck, "Same face", "Liked them? Ask for the same person next time."]].map(([Icon, name, text], order) => <Reveal as="li" key={name} order={order} className="rounded-[2rem] bg-background p-5 text-foreground sm:p-7"><Icon size={26} aria-hidden="true" /><h3 className="mt-3 text-2xl font-bold tracking-tight">{name}</h3><p className="mt-1 text-secondary">{text}</p></Reveal>)}</ul></div></section>
        <Soon />
        <Yourself />
        <section className="px-3"><div className={`rounded-[2.5rem] py-16 lg:py-24 ${YELLOW}`}><div className={`${wrap} grid gap-10 lg:grid-cols-2`}><Reveal><h2 className={h2}>What we will not do</h2></Reveal><ul className="space-y-3">{["Say it is all rotten when it is one screw", "Come at four when we said nine", "Leave dust, boxes or an open wall over the weekend", "Work on gas. Your supplier has to do that"].map((line, order) => <Reveal as="li" key={line} order={order} from="right" className="flex items-center gap-4 rounded-3xl bg-white p-4 text-lg font-semibold sm:p-5"><span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-[#141414] text-white"><X size={18} /></span>{line}</Reveal>)}</ul></div></div></section>
        <section id="questions" className={`${wrap} grid gap-10 py-16 lg:grid-cols-[1.6fr_1fr] lg:py-24`}><Faq items={FAQ} mark={YELLOW} /><Reveal className="order-first lg:order-last"><h2 className={`${h2} lg:sticky lg:top-28`}>Good questions</h2></Reveal></section>
        <section id="contact" className="px-3 pb-3"><div className="grid gap-3 lg:grid-cols-[1.2fr_1fr]"><div className="rounded-[2.5rem] bg-card p-6 sm:p-12"><h2 className={`${h2} mb-8`}>Book someone</h2><Ask button="Book it" done={`We call you within the hour to agree on the exact time. You asked for the ${part.toLowerCase()}.`} text="What is broken? One sentence is enough." extra={<div className="sm:col-span-2"><p className="mb-2 text-sm font-medium">Best time</p><Picks label="Best time" value={part} onChange={setPart} options={["Morning", "Afternoon", "Evening"]} off="bg-muted text-foreground" /></div>} /></div><div className="relative min-h-96 overflow-hidden rounded-[2.5rem]"><Photo name="fix-wall" tall alt="A man with glasses painting a wall" className="absolute inset-0" /><p className={`absolute inset-x-4 bottom-4 flex items-center gap-4 rounded-[2rem] p-5 text-lg font-bold ${YELLOW}`}><Check size={26} aria-hidden="true" className="shrink-0" />Someone picks up from 7 to 22, Sundays too.</p></div></div></section>
      </main>
      <footer className="p-3 pt-0"><div className="rounded-[2.5rem] bg-[#141414] p-6 text-white sm:p-12"><p aria-hidden="true" className="text-[12vw] sm:text-[13vw] font-extrabold uppercase leading-[0.8] tracking-[-0.05em] text-[#ffc400] [font-stretch:115%]">Fixwright</p><div className="mt-10 flex flex-wrap justify-between gap-8"><nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-1">{LINKS.map(([label, href]) => <a key={href} href={href} className="flex min-h-9 items-center font-semibold underline-offset-4 hover:underline">{label}</a>)}</nav><address className="not-italic leading-7">Werkhof 12, Hamburg. <a href="mailto:help@fixwright.example" className="font-semibold underline underline-offset-4">help@fixwright.example</a><br />A sample site with sample prices.</address></div></div></footer>
    </Site>
  );
}
