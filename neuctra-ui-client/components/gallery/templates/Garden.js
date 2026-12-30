"use client";

import { useRef, useState } from "react";
import { DM_Serif_Display, Nunito_Sans } from "next/font/google";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Bird, Check, Cloud, CloudSun, Droplets, Eraser, Flower, Leaf, Scissors, Shovel, Snowflake, Sprout, Sun, TreeDeciduous, Trees, Undo2 } from "lucide-react";
import { Ask, EASE, euro, Faq, focus, Go, Menu, NavLinks, Num, Photo, Picks, press, Reveal, Site, SPRING, wrap } from "./siteKit";

const body = Nunito_Sans({ subsets: ["latin"], display: "swap", preload: false });
const serif = DM_Serif_Display({ subsets: ["latin"], weight: "400", display: "swap", preload: false });
const LINKS = [["What we do", "#work"], ["Draw your garden", "#draw"], ["The year", "#year"], ["Plants", "#plants"], ["Prices", "#prices"]];
const h2 = `${serif.className} text-balance text-5xl leading-[1] tracking-[-0.015em] sm:text-7xl`;

const SEASONS = {
  Spring: ["garden-bloom", "A woodland garden with pink flowers and fresh leaves", Sprout, "Cut, feed, plant. Everything starts at once."],
  Summer: ["garden-path", "A gravel path between brick wall, flowers and a clipped hedge", Sun, "Water early, mow high, sit down often."],
  Autumn: ["garden-rake", "A park gardener under tall trees in low evening light", Leaf, "The best months for planting. Nobody believes us."],
  Winter: ["garden-hedge", "A stone path between high dark hedges", Snowflake, "Shapes, light and a sharp saw."],
};
const WORK = [["Looking after", "Every week, every month or twice a year. We know where the bulbs sleep.", "garden-mow", "A man in a hat mowing a bright green slope", Scissors], ["Making new", "From a building site to a place where you have breakfast.", "garden", "Dark soil, a green trowel and a small pot on a table", Shovel], ["Hedges and trees", "Straight when you want straight. Wild when the birds want wild.", "garden-cut", "A man in a white shirt cutting a conifer with shears", Trees], ["Flowers", "Something in bloom from February to November.", "garden-trim", "A gardener in a hat bending over pink flowers", Flower]];
const KINDS = { Lawn: ["#a7cf6f", 0.12, 9], Flowers: ["#f28fb0", 0.3, 26], Tree: ["#3f7d46", 0.2, 95], Path: ["#d9c7a3", 0.02, 38], Water: ["#7cc4dd", 0.25, 120] };
const START = [".", "Tree", ".", "Lawn", "Lawn", "Lawn", ".", "Flowers", "Flowers", ".", "Lawn", "Lawn", "Lawn", "Lawn", "Path", "Path", ".", "Lawn", "Lawn", "Water", "Lawn", ".", "Path", ".", "Flowers", "Lawn", "Lawn", "Lawn", "Tree", ".", "Path", "."];
const YEAR = [["Jan", "Prune fruit trees", "On a dry, frosty morning."], ["Feb", "Cut the grasses", "Before the new green shows."], ["Mar", "Feed the soil", "Compost, two fingers high."], ["Apr", "Sow the lawn", "When the forsythia fades."], ["May", "Plant out", "After the last cold nights."], ["Jun", "Let it grow", "We mow half and leave half."], ["Jul", "Water deeply", "Once a week, not a little every day."], ["Aug", "Trim the hedges", "The young birds have left."], ["Sep", "Divide perennials", "One plant becomes three."], ["Oct", "Plant trees", "Warm soil, wet air."], ["Nov", "Rake, but not all", "Hedgehogs need a heap."], ["Dec", "Sharpen everything", "And drink tea."]];
const PLANTS = { "Sun, dry": [["Lavender", "Bees by ten in the morning"], ["Yarrow", "Flat yellow plates"], ["Feather grass", "Moves when nothing else does"]], "Sun, damp": [["Purple loosestrife", "Tall, loud, easy"], ["Iris", "Two weeks of show"], ["Meadowsweet", "Smells of almonds"]], "Shade, dry": [["Cranesbill", "Covers what you want covered"], ["Epimedium", "Tough under old trees"], ["Male fern", "Asks for nothing"]], "Shade, damp": [["Hosta", "If you have no snails"], ["Astilbe", "Pink in dark corners"], ["Lady's mantle", "Holds every raindrop"]] };
const PLANS = [["Now and then", 95, "Twice a year", ["Big spring clean", "Hedges in August", "One phone call when unsure"]], ["Every month", 140, "March to November", ["Lawn, beds and edges", "Hedges and pruning", "Plants at cost price", "We water when you travel"]], ["Every week", 420, "All year", ["Everything in Every month", "Always the same gardener", "New flowers each season", "Snow cleared before seven"]]];
const FAQ = [["Do you take the cuttings away?", "Most of it becomes compost in your own garden. The rest leaves with us, included in the price."], ["Is a small garden too small?", "Our smallest is a courtyard of nine square metres. It has a cherry tree."], ["Do you use poison?", "No. We use hoes, hands, patience and the right plant in the right place."], ["We have moles.", "Congratulations on the good soil. We flatten the hills and leave the mole."], ["When is the best time to start?", "Autumn for planting, late winter for planning. For calling us, today is fine."]];

function Hero() {
  const [season, setSeason] = useState("Summer");
  const [photo, alt, , text] = SEASONS[season];
  const turn = Object.keys(SEASONS).indexOf(season);
  return (
    <section className="p-3 pt-0"><div className="relative h-[calc(100svh-6.75rem)] max-h-[60rem] min-h-[40rem] overflow-hidden rounded-[2.5rem] bg-[#22301c]">
      <AnimatePresence initial={false}><motion.picture key={photo} exit={{ opacity: 0.99 }} transition={{ duration: 1.1 }}><source media="(max-width: 640px)" srcSet={`/gallery/photos/${photo}-phone.webp`} /><motion.img src={`/gallery/photos/${photo}.webp`} alt={alt} width={1280} height={853} fetchPriority="high" initial={{ clipPath: "circle(0% at 85% 85%)" }} animate={{ clipPath: "circle(150% at 85% 85%)" }} transition={{ duration: 1.1, ease: EASE }} className="absolute inset-0 size-full object-cover" /></motion.picture></AnimatePresence>
      <div className="absolute inset-x-3 bottom-3 rounded-[2rem] bg-background p-6 text-foreground sm:right-auto sm:max-w-2xl sm:p-10"><h1 className={`${serif.className} text-balance text-6xl leading-[0.92] tracking-[-0.02em] sm:text-8xl`}>Garden care for every season</h1><p aria-live="polite" className="mt-5 min-h-14 max-w-md text-lg leading-7 text-secondary">{season}. {text}</p><div className="mt-5 flex flex-wrap gap-3"><Go>Show us your garden</Go><Go href="#draw" tone="plain" className="bg-muted!">Draw it first</Go></div></div>
      {/* The year as a wheel: press a season and it turns to the top. */}
      <div className="absolute right-4 top-4 size-44 sm:bottom-6 sm:right-6 sm:top-auto sm:size-72"><motion.div initial={false} animate={{ rotate: -turn * 90 }} transition={{ type: "spring", stiffness: 70, damping: 14 }} className="relative size-full rounded-full bg-background">{Object.entries(SEASONS).map(([name, [, , Icon]], index) => <button key={name} type="button" aria-pressed={season === name} aria-label={name} onClick={() => setSeason(name)} style={{ transform: `rotate(${index * 90}deg)` }} className="pointer-events-none absolute inset-0 rounded-full"><span className={`pointer-events-auto absolute left-1/2 top-2 grid size-11 -translate-x-1/2 cursor-pointer place-items-center rounded-full transition-colors duration-500 sm:top-3 sm:size-18 ${season === name ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}><Icon aria-hidden="true" className="size-6 sm:size-8" /></span></button>)}</motion.div><span aria-hidden="true" className={`${serif.className} pointer-events-none absolute inset-0 grid place-items-center text-lg text-foreground sm:text-3xl`}>{season}</span></div>
    </div></section>
  );
}

function Work() {
  return (
    <section id="work" className={`${wrap} py-16 lg:py-24`}><Reveal className="grid gap-6 lg:grid-cols-2 lg:items-end"><h2 className={h2}>Hands in the ground since 2009</h2><p className="max-w-md text-lg leading-8 text-secondary">Seven gardeners, two old vans and a nursery behind the workshop. We plant what we have grown ourselves.</p></Reveal>
      <ul className="mt-12 space-y-4">{WORK.map(([name, text, photo, alt, Icon], index) => <Reveal as="li" key={name} from={index % 2 ? "right" : "left"} className={`group grid overflow-hidden rounded-[2.5rem] bg-card md:grid-cols-2`}><Photo name={photo} alt={alt} tall={["garden-mow", "garden-trim"].includes(photo)} className={`h-64 md:h-80 ${index % 2 ? "md:order-last" : ""}`} /><div className="flex flex-col justify-between gap-8 p-6 sm:p-10"><Icon size={36} strokeWidth={1.5} aria-hidden="true" className="text-primary transition-transform duration-700 group-hover:rotate-12 motion-reduce:transform-none" /><div><h3 className={`${serif.className} text-4xl sm:text-5xl`}>{name}</h3><p className="mt-3 max-w-md text-lg leading-8 text-secondary">{text}</p></div></div></Reveal>)}</ul></section>
  );
}

function Cell({ kind }) {
  if (kind === ".") return null;
  return (
    <motion.svg key={kind} aria-hidden="true" viewBox="0 0 60 60" initial={{ scale: 0.3 }} animate={{ scale: 1 }} transition={SPRING} className="absolute inset-0 size-full">
      <rect width="60" height="60" rx="14" fill={kind === "Tree" || kind === "Flowers" ? KINDS.Lawn[0] : KINDS[kind][0]} />
      {kind === "Lawn" && <path d="M14 24v-7M18 24v-10M40 44v-8M44 44v-11M36 18v-6" stroke="#6f9b3d" strokeWidth="3" strokeLinecap="round" />}
      {kind === "Tree" && <><path d="M30 52V36" stroke="#6b4a2b" strokeWidth="6" strokeLinecap="round" /><circle cx="30" cy="25" r="19" fill="#3f7d46" /><circle cx="23" cy="20" r="7" fill="#5c9a5c" /></>}
      {kind === "Flowers" && [[18, 20], [40, 16], [30, 36], [14, 44], [46, 42]].map(([x, y], index) => <g key={x}><circle cx={x} cy={y} r="7.5" fill={index % 2 ? "#fff3b0" : "#f28fb0"} /><circle cx={x} cy={y} r="2.8" fill="#b3482f" /></g>)}
      {kind === "Path" && <path d="M10 14h16M34 14h16M10 30h8M26 30h24M10 46h22M40 46h10" stroke="#b79f73" strokeWidth="5" strokeLinecap="round" />}
      {kind === "Water" && <path d="M10 22q7-7 14 0t14 0 12 0M10 38q7-7 14 0t14 0 12 0" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />}
    </motion.svg>
  );
}

function Draw() {
  const [cells, setCells] = useState(START);
  const [past, setPast] = useState([]);
  const [tool, setTool] = useState("Flowers");
  const set = (next) => { setPast((all) => [...all.slice(-20), cells]); setCells(next); };
  const used = cells.filter((kind) => kind !== ".");
  const hours = used.reduce((sum, kind) => sum + KINDS[kind][1], 0);
  const cost = used.reduce((sum, kind) => sum + KINDS[kind][2] * 4, 0);
  return (
    <section id="draw" className="px-3"><div className="rounded-[2.5rem] bg-[#22301c] py-16 text-white lg:py-24"><div className={`${wrap} grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-14`}>
      <div className="flex flex-col justify-between gap-8"><Reveal><h2 className={h2}>Draw your garden</h2><p className="mt-4 max-w-md text-lg leading-8">Pick something, press a square. One square is two by two metres.</p></Reveal>
        <div role="group" aria-label="What to plant" className="flex flex-wrap gap-2">{[...Object.keys(KINDS), "Empty"].map((kind) => <button key={kind} type="button" aria-pressed={tool === kind} onClick={() => setTool(kind)} className={`flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full px-5 font-semibold ${press} focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white ${tool === kind ? "bg-white text-[#22301c]" : "bg-white/12"}`}>{kind === "Empty" ? <Eraser size={18} aria-hidden="true" /> : <span aria-hidden="true" style={{ backgroundColor: KINDS[kind][0] }} className="size-4 rounded-full" />}{kind}</button>)}</div>
        <dl className="grid grid-cols-2 gap-3"><div className="rounded-3xl bg-white/12 p-5"><dt>Care in a month</dt><dd className={`${serif.className} mt-1 text-4xl sm:text-5xl`}><Num value={hours} format={(value) => value.toFixed(1)} /> h</dd></div><div className="rounded-3xl bg-white/12 p-5"><dt>To make it, about</dt><dd className={`${serif.className} mt-1 text-4xl sm:text-5xl`}><Num value={cost} format={(value) => euro(Math.round(value / 10) * 10)} /></dd></div></dl></div>
      <Reveal from="grow"><div role="group" aria-label="Garden plan, eight by four squares" className="grid grid-cols-8 gap-1 rounded-[2rem] bg-[#5b4630] p-2 sm:gap-1.5 sm:p-4">{cells.map((kind, index) => <button key={index} type="button" aria-label={`Row ${Math.floor(index / 8) + 1}, square ${(index % 8) + 1}: ${kind === "." ? "empty" : kind.toLowerCase()}`} onClick={() => set(cells.map((old, place) => (place === index ? (tool === "Empty" || old === tool ? "." : tool) : old)))} className="relative aspect-square cursor-pointer rounded-[24%] bg-[#6d5539] transition-colors hover:bg-[#80664a] focus-visible:outline-3 focus-visible:outline-white"><Cell kind={kind} /></button>)}</div>
        <div className="mt-4 flex justify-between gap-3"><button type="button" disabled={!past.length} onClick={() => { setCells(past.at(-1)); setPast(past.slice(0, -1)); }} className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-white/12 px-5 font-semibold disabled:opacity-50 ${press} focus-visible:outline-3 focus-visible:outline-white`}><Undo2 size={18} aria-hidden="true" />Undo</button><Go tone="plain" className="bg-white! text-[#22301c]!">Ask us to build it</Go></div></Reveal>
    </div></div></section>
  );
}

function Year() {
  const [month, setMonth] = useState(9);
  const [name, job, tip] = YEAR[month];
  return (
    <section id="year" className={`${wrap} grid items-center gap-10 py-16 lg:grid-cols-2 lg:gap-16 lg:py-24`}>
      <div role="group" aria-label="Month" className="relative mx-auto aspect-square w-full max-w-lg rounded-full bg-card">
        <motion.span aria-hidden="true" initial={false} animate={{ rotate: month * 30 }} transition={{ type: "spring", stiffness: 90, damping: 14 }} className="absolute inset-0"><span className="absolute left-1/2 top-[2.5%] size-[19%] -translate-x-1/2 rounded-full bg-primary" /></motion.span>
        {YEAR.map(([label], index) => { const angle = ((index * 30 - 90) * Math.PI) / 180; return <button key={label} type="button" aria-pressed={month === index} onClick={() => setMonth(index)} style={{ left: `${(50 + Math.cos(angle) * 38).toFixed(2)}%`, top: `${(50 + Math.sin(angle) * 38).toFixed(2)}%` }} className={`absolute grid size-[17%] -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full font-bold transition-colors duration-300 ${focus} ${month === index ? "text-primary-foreground" : ""}`}>{label}</button>; })}
        <div aria-live="polite" className="absolute inset-[27%] grid place-content-center text-center"><AnimatePresence mode="wait" initial={false}><motion.div key={name} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.1 }} transition={{ duration: 0.2 }}><p className={`${serif.className} text-2xl leading-tight sm:text-4xl`}>{job}</p><p className="mt-2 text-sm leading-5 text-secondary sm:text-base">{tip}</p></motion.div></AnimatePresence></div>
      </div>
      <Reveal><h2 className={h2}>Every month has one job that matters</h2><p className="mt-5 max-w-md text-lg leading-8 text-secondary">Do that one and most of the others solve themselves. We send you a message on the first of each month, also if you are not a customer.</p><Go className="mt-7">Get the monthly message</Go></Reveal>
    </section>
  );
}

/** A plant that grows while you scroll past it. */
function Grow() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end 0.7"] });
  const leaf = [useTransform(scrollYProgress, [0.15, 0.3], [0, 1]), useTransform(scrollYProgress, [0.35, 0.5], [0, 1]), useTransform(scrollYProgress, [0.55, 0.7], [0, 1]), useTransform(scrollYProgress, [0.75, 0.95], [0, 1])];
  const steps = [["We walk around", "An hour in your garden, with boots and a spade. We look at soil, light and where you like to sit."], ["You get a drawing", "By hand, with plant names you can read and one price."], ["We dig", "Three to ten days. We start at eight and rinse the path every evening."], ["It grows", "We come back after four weeks and after one year, for nothing."]];
  return (
    <section ref={ref} className="px-3"><div className="rounded-[2.5rem] bg-primary/10 py-16 lg:py-24"><div className={wrap}><Reveal><h2 className={`${h2} max-w-3xl`}>First a walk, then a spade</h2></Reveal>
      <div className="mt-12 grid grid-cols-[4.5rem_1fr] gap-4 sm:grid-cols-[14rem_1fr] sm:gap-10"><svg aria-hidden="true" viewBox="0 0 120 800" preserveAspectRatio="xMidYMax meet" className="h-full max-h-[52rem] w-full text-primary"><motion.path d="M60 800C60 700 40 640 60 560S84 420 60 330 50 190 60 100" fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" style={{ pathLength: scrollYProgress }} />{[["M56 640Q4 640 0 580 56 580 56 640Z", "56px 640px"], ["M66 470q50-4 54-58-54 0-54 58Z", "66px 470px"], ["M58 300Q8 300 4 244q54 0 54 56Z", "58px 300px"]].map(([d, origin], index) => <motion.path key={d} d={d} fill="currentColor" style={{ scale: leaf[index], transformOrigin: origin }} />)}<motion.g style={{ scale: leaf[3], transformOrigin: "60px 80px" }}>{[0, 60, 120, 180, 240, 300].map((angle) => <ellipse key={angle} cx="60" cy="50" rx="17" ry="30" fill="#f28fb0" transform={`rotate(${angle} 60 80)`} />)}<circle cx="60" cy="80" r="15" fill="#fff3b0" /></motion.g></svg>
        <ol className="flex flex-col gap-4">{steps.map(([name, text], index) => <Reveal as="li" key={name} from="right" className="flex flex-1 flex-col justify-center rounded-[2rem] bg-card p-6 sm:min-h-44 sm:p-10"><h3 className={`${serif.className} text-3xl sm:text-4xl`}>{index + 1}. {name}</h3><p className="mt-2 max-w-lg text-lg leading-8 text-secondary">{text}</p></Reveal>)}</ol></div></div></div></section>
  );
}

function Plants() {
  const [light, setLight] = useState("Sun");
  const [soil, setSoil] = useState("dry");
  return (
    <section id="plants" className={`${wrap} py-16 lg:py-24`}><Reveal className="flex flex-wrap items-end justify-between gap-6"><h2 className={`${h2} max-w-2xl`}>What will be happy there?</h2><div className="flex flex-wrap gap-6"><Picks label="Light" value={light} onChange={setLight} options={[["Sun", <span key="s" className="flex items-center gap-2"><CloudSun size={18} aria-hidden="true" />Sun</span>], ["Shade", <span key="h" className="flex items-center gap-2"><Cloud size={18} aria-hidden="true" />Shade</span>]]} /><Picks label="Soil" value={soil} onChange={setSoil} options={[["dry", "Dry soil"], ["damp", "Damp soil"]]} /></div></Reveal>
      <ul aria-live="polite" className="mt-10 grid gap-4 md:grid-cols-3">{PLANTS[`${light}, ${soil}`].map(([name, text], index) => <motion.li key={name} initial={{ opacity: 0, y: 50, rotate: index - 1 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 0.6, delay: index * 0.08, ease: EASE }} className="flex min-h-80 flex-col justify-between overflow-hidden rounded-[2rem] bg-card p-6 sm:p-8"><svg aria-hidden="true" viewBox="0 0 200 130" className="h-40 text-primary">{Array.from({ length: 5 + index * 2 }, (_, stem) => { const x = 100 + (stem - (4 + index * 2) / 2) * 15; const top = 20 + ((stem * 37) % 44); return <g key={stem}><motion.path d={`M100 130Q${(100 + x) / 2} 80 ${x} ${top}`} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, delay: 0.2 + stem * 0.05 }} />{index === 0 ? <motion.ellipse cx={x} cy={top} rx="5" ry="13" fill={light === "Sun" ? "#a38be0" : "#f28fb0"} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.7 + stem * 0.05 }} /> : index === 1 ? <motion.circle cx={x} cy={top} r="9" fill={soil === "dry" ? "#f3c63f" : "#7c8fe0"} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.7 + stem * 0.05 }} /> : null}</g>; })}</svg><div><h3 className={`${serif.className} text-4xl`}>{name}</h3><p className="mt-1 text-lg text-secondary">{text}</p></div></motion.li>)}</ul></section>
  );
}

function Prices() {
  return (
    <section id="prices" className="px-3"><div className="rounded-[2.5rem] bg-card py-16 lg:py-24"><div className={wrap}><Reveal><h2 className={`${h2} text-center`}>How often should we come?</h2></Reveal>
      <ul className="mt-12 grid items-end gap-4 lg:grid-cols-3">{PLANS.map(([name, price, when, lines], index) => <Reveal as="li" key={name} order={index} className={`flex flex-col rounded-[2rem] p-6 sm:p-8 ${index === 1 ? "bg-primary text-primary-foreground lg:py-14" : "bg-muted"}`}><p className="font-semibold">{when}</p><h3 className={`${serif.className} mt-1 text-4xl`}>{name}</h3><p className="mt-6"><span className={`${serif.className} text-6xl`}>{euro(price)}</span> a {index ? "month" : "visit"}</p><ul className="my-7 space-y-3">{lines.map((line) => <li key={line} className="flex gap-3"><Check size={20} aria-hidden="true" className="mt-0.5 shrink-0" />{line}</li>)}</ul><Go tone={index === 1 ? "plain" : "main"} className="mt-auto">Start with this</Go></Reveal>)}</ul></div></div></section>
  );
}

function Wild() {
  const [share, setShare] = useState("Half");
  const visitors = { None: ["1 blackbird", "Some ants"], Half: ["Blackbirds and tits", "Bumblebees all summer", "A hedgehog, sometimes"], Most: ["A family of wrens", "Nine kinds of butterfly", "The hedgehog moves in", "Frogs, if there is water"] }[share];
  return (
    <section className={`${wrap} py-16 lg:py-24`}><div className="grid gap-3 lg:grid-cols-[1.3fr_1fr]"><Reveal from="open" className="relative min-h-96 overflow-hidden rounded-[2.5rem]"><Photo name="garden-work" tall alt="A gardener trimming a tall green hedge" className="absolute inset-0" /></Reveal><div className="rounded-[2.5rem] bg-muted p-6 sm:p-10"><Bird size={36} strokeWidth={1.5} aria-hidden="true" className="text-primary" /><h2 className={`${serif.className} mt-6 text-4xl leading-tight sm:text-5xl`}>How wild may it be?</h2><p className="mt-3 text-lg leading-8 text-secondary">Leave a corner alone and see who comes.</p><Picks className="mt-6" label="Wild part" value={share} onChange={setShare} options={["None", "Half", "Most"]} /><ul aria-live="polite" className="mt-6 min-h-60 space-y-2">{visitors.map((line, order) => <motion.li key={line} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: order * 0.1, ease: EASE, duration: 0.4 }} className="rounded-2xl bg-card px-5 py-3 font-semibold">{line}</motion.li>)}</ul></div></div></section>
  );
}

export default function Garden() {
  const [size, setSize] = useState("Middle");
  return (
    <Site font={body} light={["#2f6a34", "#ffffff", "#f6f4ea", "#1c2718", "#53604b", "#e8ead8", "#fffefa", "#d8dcc6"]} dark={["#3a8240", "#ffffff", "#0e130c", "#eff4e8", "#b4c1aa", "#1e271a", "#161d13", "#334029", "#a5d79a"]}>
      <header className="relative z-40 flex h-24 items-center justify-between px-6 sm:px-9"><a href="#top" className={`${serif.className} flex items-center gap-2 rounded-xl text-3xl ${focus}`}><TreeDeciduous size={28} strokeWidth={1.6} aria-hidden="true" className="text-primary" />Mossline</a><NavLinks links={LINKS} className="rounded-full bg-card p-1" /><div className="flex items-center gap-1"><Go className="min-h-12 px-5 text-sm max-sm:hidden">Ask for a walk</Go><Menu links={LINKS} action="Ask for a walk" /></div></header>
      <main>
        <Hero />
        <Work />
        <Draw />
        <Year />
        <Grow />
        <Plants />
        <Prices />
        <Wild />
        <section aria-label="Water" className="px-3"><Reveal className="grid items-center gap-8 rounded-[2.5rem] bg-[#cfe8ef] p-6 text-[#12303a] sm:p-12 lg:grid-cols-[auto_1fr_auto]"><Droplets size={64} strokeWidth={1.2} aria-hidden="true" /><h2 className={`${serif.className} max-w-3xl text-4xl leading-tight sm:text-5xl`}>A good garden needs water in its first year. After that, mostly rain.</h2><Go tone="dark" className="bg-[#12303a]! text-white!">Plan for dry summers <ArrowRight size={18} aria-hidden="true" /></Go></Reveal></section>
        <section id="questions" className={`${wrap} grid gap-10 py-16 lg:grid-cols-[1fr_1.6fr] lg:py-24`}><Reveal><h2 className={`${h2} lg:sticky lg:top-10`}>Asked over the fence</h2></Reveal><Faq items={FAQ} /></section>
        <section id="contact" className="px-3 pb-3"><div className="grid overflow-hidden rounded-[2.5rem] bg-card lg:grid-cols-2"><Photo name="garden-bloom" alt="A path through a garden with old trees and flowers" className="h-72 lg:h-auto" /><div className="p-6 sm:p-12"><h2 className={`${serif.className} mb-7 text-5xl leading-none sm:text-6xl`}>Shall we come for a walk?</h2><Ask button="Ask for a walk" done="We will call to find a dry afternoon. The first walk costs nothing." text="Tell us about the garden" extra={<div className="sm:col-span-2"><p className="mb-2 text-sm font-medium">How big is it?</p><Picks label="Garden size" value={size} onChange={setSize} options={["Balcony", "Small", "Middle", "Large"]} off="bg-muted text-foreground" /></div>} /></div></div></section>
      </main>
      <footer className="p-3 pt-0"><div className="relative overflow-hidden rounded-[2.5rem] bg-[#22301c] px-6 pb-40 pt-10 text-white sm:px-12"><div className="flex flex-wrap justify-between gap-10"><p className={`${serif.className} text-5xl`}>Mossline</p><nav aria-label="Footer" className="grid grid-cols-2 gap-x-10">{LINKS.map(([label, href]) => <a key={href} href={href} className="flex min-h-9 items-center font-semibold underline-offset-4 hover:underline">{label}</a>)}</nav><address className="not-italic leading-8">Nursery Lane 3, Freiburg<br /><a href="mailto:hello@mossline.example" className="font-semibold underline underline-offset-4">hello@mossline.example</a><br />A sample site with sample prices</address></div>
        <svg aria-hidden="true" viewBox="0 0 1200 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-28 w-full">{Array.from({ length: 90 }, (_, blade) => { const x = blade * 13.6; const tall = 40 + ((blade * 47) % 60); return <motion.path key={blade} d={`M${x} 124Q${x + 4} ${120 - tall / 2} ${x + ((blade % 5) - 2) * 7} ${120 - tall}`} fill="none" stroke={blade % 3 ? "#7fb069" : "#4f8a4a"} strokeWidth="6" strokeLinecap="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: (blade % 18) * 0.03, ease: EASE }} />; })}</svg></div></footer>
    </Site>
  );
}
