"use client";

import { useState } from "react";
import { Albert_Sans } from "next/font/google";
import { AnimatePresence, motion } from "framer-motion";
import { Slider } from "@neuctra/ui";
import { ArrowRight, Phone, Plus, Undo2, X } from "lucide-react";
import { Ask, EASE, euro, Faq, focus, Go, Menu, NavLinks, Num, Photo, Picks, Reveal, Site, SPRING, Swap, wrap } from "./siteKit";

const font = Albert_Sans({ subsets: ["latin"], display: "swap", preload: false });
const LINKS = [["Jobs", "#jobs"], ["The van", "#van"], ["What it costs", "#cost"], ["Try it first", "#yourself"], ["Questions", "#questions"]];
const h2 = "text-balance text-5xl font-semibold leading-[1] tracking-[-0.05em] sm:text-7xl";

// Each spot: place in the room photo in percent, close-up, minutes, what is wrong, what we do.
const SPOTS = {
  Light: [[60, 27], "fix-bulb", "A man screwing a bulb into a ceiling lamp", 40, "It flickers", "Often the switch, not the lamp. We check both."],
  Tap: [[52, 52], "fix-tap", "A chrome tap with a thin thread of water", 35, "It drips", "A new washer, a clean seat, a dry sink."],
  Socket: [[5, 50], "fix-socket", "A screwdriver fixing two open wall sockets", 45, "It is loose", "Please do not use it until we have been."],
  Cupboard: [[33, 68], "fix-hinge", "A hand holding a hinge against a white door", 30, "It hangs", "New screws, straight hinges, a door that shuts."],
  Door: [[86, 57], "fix-frame", "A man on a ladder working on a door frame", 60, "It sticks", "Two millimetres off the edge, oil on the hinges."],
  Wall: [[24, 32], "fix-patch", "A man filling holes in a white wall", 90, "It has a hole", "Fill, sand, paint. You will not find it again."],
};
const JOBS = [["Water", "Taps, drains, toilets, washing machines", 50, "fix-plumber", "A plumber tightening a brass valve", "lg:col-span-2 lg:row-span-2"], ["Power", "Sockets, lamps, ovens, doorbells", 60, "fix-breaker", "An electrician at an open fuse box", "lg:col-span-2"], ["Walls", "Holes, paint, wallpaper, tiles", 50, "fix-roller", "A man painting a wall with a long roller", ""], ["Heat", "Radiators, valves, thermostats", 60, "fix-radiator", "A white radiator under a bright window", ""], ["Wood", "Shelves, doors, floors, kitchens", 50, "fix-wood", "A carpenter cutting a board in his workshop", "lg:col-span-2"], ["Outside", "Fences, gutters, garden sheds", 50, "fix-fence", "A man in a red shirt mending a wooden fence", "lg:col-span-2"]];
const DRAWERS = [["Screws and plugs", "Every size you have at home, and the one you lost.", "fix-trays", "Four orange trays full of screws and wall plugs"], ["Hand tools", "Hammer, square, clamps. Older than some of our people.", "fix-tools", "A hammer, a square and clamps on a wooden bench"], ["Pliers", "For the nut that has not moved since 1987.", "fix-pliers", "Red pipe pliers on a stone floor"], ["Sealants", "White, clear and grey. Dry by the evening.", "fix-tubes", "The tips of three sealant tubes"]];
const SOON = { Tonight: ["Water on the floor or no power", "Turn off the main tap or the main switch first. Call us, do not write.", "Within 2 hours", "80% more, nights included", "fix-water", "Water swirling into a drain"], "This week": ["It works, but not well", "You get a time window of one hour, not half a day.", "Within 3 days", "Normal price", "fix-window", "A man fixing a white window frame with a drill"], "Some day": ["It has been like that for years", "Collect five small jobs. We do them in one morning.", "Within 3 weeks", "15% less", "fix-rail", "An old paintbrush on a weathered garden fence"] };
const SELF = [["The drain is slow", "Hot water, two spoons of baking soda, half a glass of vinegar. Wait ten minutes, rinse.", "Still slow after two tries", "fix-drain", "A steel sink drain from above"], ["The radiator gurgles", "Turn the small valve with the key until water comes, then close it. Hold a cloth under it.", "The pressure drops again next day", "fix-heat", "A red radiator in front of a red wall"], ["The bulb is dead", "Switch off, let it cool, turn it left. Take it to the shop and buy the same foot.", "The new one is dark too", "thing-lamp", "A white lamp on a wooden stool"], ["The sink smells", "Unscrew the bend under it over a bucket, rinse it, screw it back by hand.", "It drips afterwards", "fix-sink", "A round steel sink with a curved tap"]];
const FAQ = [["Do you come for one small thing?", "Yes. One loose screw is a job. The first half hour is the smallest amount we write down."], ["Is the drive included?", "Inside the ring road, yes. Outside it is a flat 15 euros, both ways."], ["Who buys the material?", "We carry the usual parts and charge what they cost us. You see the receipt."], ["What if you cannot fix it?", "Then you pay for the time until we knew, half an hour at most, and we tell you who can."], ["Do I get a guarantee?", "Two years on our work. If the same thing breaks, the same person comes back for nothing."], ["Are you allowed to do electrics?", "Our electricians are. The others will not touch a wire, however much you ask."]];

/** A real kitchen. Press what is broken and the close-up opens from that spot. */
function Hero() {
  const [name, setName] = useState(null);
  const [[x, y] = [], photo, alt, minutes, says, text] = SPOTS[name] ?? [];
  return (
    <section className={`${wrap} grid items-stretch gap-6 pb-16 pt-2 lg:grid-cols-[minmax(0,.58fr)_minmax(0,1fr)] lg:gap-8 lg:pb-24`}>
      <div className="flex flex-col justify-between gap-5"><h1 className="text-balance text-[clamp(3.25rem,5.6vw,4.75rem)] font-semibold leading-[0.92] tracking-[-0.065em]">Home repairs, priced upfront</h1>
        <div aria-live="polite" className="min-h-21"><AnimatePresence mode="wait" initial={false}><motion.p key={name ?? "room"} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22, ease: EASE }} className="max-w-md text-lg leading-7 text-secondary">{name ? <><b className="block text-xl font-semibold text-foreground">{name}: {says.toLowerCase()}. {euro(20 + minutes)}, about {minutes} minutes.</b>{text}</> : "Press what is broken in the kitchen. You see the price, the time and what we do about it."}</motion.p></AnimatePresence></div>
        <ul className="grid grid-cols-2 gap-2 max-lg:hidden">{Object.entries(SPOTS).map(([spot, [, , , time]]) => <li key={spot}><button type="button" aria-pressed={name === spot} onClick={() => setName(name === spot ? null : spot)} className={`flex min-h-13 w-full cursor-pointer items-center justify-between gap-2 rounded-2xl px-5 text-lg font-semibold transition-colors duration-300 ${focus} ${name === spot ? "bg-foreground text-background" : "bg-card hover:bg-muted"}`}>{spot}<span className="tabular-nums">{euro(20 + time)}</span></button></li>)}</ul>
        <div className="flex flex-wrap gap-2"><Go>Book someone <ArrowRight size={18} aria-hidden="true" /></Go><Go href="#yourself" tone="plain">Fix it myself</Go></div></div>
      <div className="relative aspect-[3/2] self-center overflow-hidden rounded-[1.75rem] bg-muted sm:rounded-[2.5rem] lg:max-h-[calc(100svh-7rem)] lg:w-full">
        <img src="/gallery/photos/fix-room.webp" alt="A bright kitchen with a table, glass lamps, white cupboards and a garden door" width={1800} height={1200} fetchPriority="high" className="absolute inset-0 size-full object-fill" />
        {Object.entries(SPOTS).map(([spot, [[left, top]]]) => <button key={spot} type="button" aria-label={`${spot} is broken`} tabIndex={name ? -1 : 0} onClick={() => setName(spot)} style={{ left: `${left}%`, top: `${top}%` }} className={`group absolute grid min-h-11 min-w-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full ${focus} ${left < 10 ? "sm:translate-x-[-25%]" : ""}`}><span className="flex items-center gap-1.5 rounded-full bg-white p-1.5 font-semibold text-[#16181a] transition-colors duration-300 group-hover:bg-[#d3290f] group-hover:text-white sm:py-2 sm:pl-2.5 sm:pr-4"><Plus size={18} aria-hidden="true" className="transition-transform duration-300 group-hover:rotate-90 motion-reduce:transform-none" /><span className="max-sm:hidden">{spot}</span></span></button>)}
        <AnimatePresence>{name && <motion.div key={name} initial={{ clipPath: `circle(0% at ${x}% ${y}%)` }} animate={{ clipPath: `circle(150% at ${x}% ${y}%)` }} exit={{ clipPath: `circle(0% at ${x}% ${y}%)` }} transition={{ duration: 0.9, ease: EASE }} className="absolute inset-0 bg-muted"><img src={`/gallery/photos/${photo}.webp`} alt={alt} className="size-full object-cover" /><button type="button" onClick={() => setName(null)} className={`absolute bottom-4 left-4 flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-white px-5 font-semibold text-[#16181a] sm:bottom-6 sm:left-6 ${focus}`}><Undo2 size={18} aria-hidden="true" />Back to the kitchen</button></motion.div>}</AnimatePresence>
      </div>
    </section>
  );
}

function Jobs() {
  return (
    <section id="jobs" className={`${wrap} pb-16 lg:pb-24`}><Reveal className="flex flex-wrap items-end justify-between gap-6"><h2 className={h2}>Six trades, one number</h2><p className="max-w-xs text-lg leading-7 text-secondary">Electricians do electrics. Plumbers do water. Nobody guesses.</p></Reveal>
      <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:auto-rows-[17rem] lg:grid-cols-4">{JOBS.map(([name, text, price, photo, alt, span], order) => <Reveal as="li" key={name} order={order % 3} className={span}><a href="#contact" className={`group relative block h-72 overflow-hidden rounded-[2rem] lg:h-full ${focus}`}><img src={`/gallery/photos/${photo}.webp`} alt={alt} width={1280} height={853} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.06] motion-reduce:transform-none" /><span className="absolute inset-x-3 bottom-3 rounded-[1.25rem] bg-background px-5 py-4"><span className="flex items-baseline justify-between gap-3 text-2xl font-semibold tracking-[-0.035em]"><b className="font-semibold">{name}</b><span className="text-lg tracking-normal">from {euro(price)}</span></span><span className="grid grid-rows-[1fr] transition-[grid-template-rows] duration-500 ease-out lg:grid-rows-[0fr] lg:group-hover:grid-rows-[1fr] lg:group-focus-visible:grid-rows-[1fr] motion-reduce:transition-none"><span className="overflow-hidden leading-6 text-secondary">{text}</span></span></span></a></Reveal>)}</ul></section>
  );
}

/** Four drawers. The open one shows what lies in it. */
function Van() {
  const [open, setOpen] = useState(0);
  return (
    <section id="van" className="px-4 sm:px-6"><div className="mx-auto max-w-[77rem] rounded-[2.5rem] bg-[#16181a] px-4 py-14 text-white sm:px-10 lg:py-20"><Reveal className="flex flex-wrap items-end justify-between gap-6"><h2 className={h2}>Pull out a drawer</h2><p className="max-w-sm text-lg leading-7">The van carries the parts that break most. So the job ends today, not after a trip to the shop.</p></Reveal>
      <ul className="mt-10 space-y-2">{DRAWERS.map(([name, text, photo, alt], index) => {
        const on = open === index;
        return <li key={name} className={`relative overflow-hidden rounded-[1.75rem] bg-[#2a2d30] transition-[height] duration-700 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${on ? "h-[24rem] sm:h-[30rem]" : "h-20 sm:h-24"}`}>
          <img src={`/gallery/photos/${photo}.webp`} alt={alt} width={1280} height={853} loading="lazy" className="absolute left-0 top-1/2 h-[24rem] w-full -translate-y-1/2 object-cover sm:h-[30rem]" />
          <button type="button" aria-expanded={on} onClick={() => setOpen(index)} className="absolute inset-0 cursor-pointer rounded-[1.75rem] text-left focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-white"><span className="absolute left-3 top-3 flex h-14 items-center rounded-full bg-white px-6 text-xl font-semibold tracking-tight text-[#16181a] sm:left-4 sm:top-4 sm:h-16 sm:px-8 sm:text-3xl">{name}</span></button>
          <p aria-hidden={!on} className={`pointer-events-none absolute bottom-3 left-3 max-w-sm rounded-[1.25rem] bg-white p-5 text-lg font-medium leading-6 text-[#16181a] transition-[opacity,translate] duration-500 max-sm:right-3 sm:bottom-4 sm:left-4 ${on ? "delay-300" : "translate-y-6 opacity-0"}`}>{text}</p></li>;
      })}</ul></div></section>
  );
}

function Cost() {
  const [minutes, setMinutes] = useState(60);
  const parts = Math.round(minutes * 0.28);
  const lines = [["Coming to you", 20], ["Work", minutes], ["Parts, roughly", parts]];
  const total = 20 + minutes + parts;
  return (
    <section id="cost" className={`${wrap} py-16 lg:py-24`}><div className="grid gap-10 lg:grid-cols-2 lg:gap-20"><Reveal className="flex flex-col justify-between gap-10"><div><h2 className={h2}>One euro a minute</h2><p className="mt-5 max-w-md text-lg leading-7 text-secondary">Plus 20 euros for coming. That is the whole price list. The clock stops when the floor is swept.</p></div><Slider label="How long could it take?" min={15} max={240} step={15} value={minutes} onChange={setMinutes} showValue size="lg" formatValue={(value) => `${value} min`} /></Reveal>
      <Reveal order={1}><p className="text-[clamp(6rem,14vw,14rem)] font-semibold leading-[0.8] tracking-[-0.07em]"><Num value={total} format={euro} /></p><div aria-hidden="true" className="mt-10 flex h-16 gap-1.5">{lines.map(([name, amount], index) => <motion.span key={name} initial={false} animate={{ flexGrow: amount }} transition={SPRING} className={`min-w-3 basis-0 rounded-2xl ${["bg-foreground", "bg-primary", "bg-border"][index]}`} />)}</div><ul className="mt-5 flex flex-wrap gap-x-8 gap-y-2 text-lg">{lines.map(([name, amount]) => <li key={name}><b className="font-semibold tabular-nums">{euro(amount)}</b> <span className="text-secondary">{name.toLowerCase()}</span></li>)}</ul></Reveal></div></section>
  );
}

function Soon() {
  const [when, setWhen] = useState("This week");
  const [sign, text, time, price, photo, alt] = SOON[when];
  return (
    <section className="px-4 sm:px-6"><div className="mx-auto grid max-w-[77rem] gap-3 lg:grid-cols-[1.4fr_1fr]"><Swap name={photo} alt={alt} className="h-80 rounded-[2.5rem] sm:h-[36rem]" /><div className="flex flex-col justify-between gap-10 rounded-[2.5rem] bg-card p-6 sm:p-10"><div><h2 className={h2}>How bad is it?</h2><Picks className="mt-7" label="How soon" value={when} onChange={setWhen} options={Object.keys(SOON)} off="bg-background text-foreground" /></div>
      <div aria-live="polite" className="min-h-56"><motion.div key={when} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE }}><p className="text-6xl font-semibold tracking-[-0.055em]">{time}</p><p className="mt-2 text-lg font-semibold text-primary">{price}</p><h3 className="mt-6 text-2xl font-semibold tracking-tight">{sign}</h3><p className="mt-1 max-w-md text-lg leading-7 text-secondary">{text}</p></motion.div></div></div></div></section>
  );
}

function Yourself() {
  const [open, setOpen] = useState(0);
  return (
    <section id="yourself" className={`${wrap} py-16 lg:py-24`}><Reveal className="flex flex-wrap items-end justify-between gap-6"><h2 className={`${h2} max-w-4xl`}>Try this before you pay us</h2><p className="max-w-xs text-lg leading-7 text-secondary">We would rather come for something interesting.</p></Reveal>
      <ul className="mt-10 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{SELF.map(([name, text, stop, photo, alt], index) => {
        const on = open === index;
        return <Reveal as="li" key={name} order={index}><button type="button" aria-expanded={on} onClick={() => setOpen(on ? -1 : index)} className={`group relative flex h-[27rem] w-full cursor-pointer flex-col justify-end overflow-hidden rounded-[2rem] bg-muted p-3 text-left ${focus}`}><img src={`/gallery/photos/${photo}.webp`} alt={alt} width={1000} height={1000} loading="lazy" className="absolute inset-x-0 top-0 h-[22rem] w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105 motion-reduce:transform-none" />
          <span className="relative block rounded-[1.25rem] bg-background p-5"><span className="flex items-center justify-between gap-3 text-2xl font-semibold leading-7 tracking-[-0.035em]">{name}<motion.span aria-hidden="true" initial={false} animate={{ rotate: on ? 135 : 0 }} transition={SPRING} className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><Plus size={18} /></motion.span></span><span aria-hidden={!on} className={`grid transition-[grid-template-rows] duration-600 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}><span className="overflow-hidden"><span className="block pt-3 leading-6 text-secondary">{text}</span><span className="mt-3 block font-semibold leading-5">Call us if: {stop.toLowerCase()}.</span></span></span></span></button></Reveal>;
      })}</ul></section>
  );
}

export default function Handyman() {
  const [part, setPart] = useState("Morning");
  return (
    <Site font={font} light={["#d3290f", "#ffffff", "#ffffff", "#16181a", "#54595f", "#eceeef", "#f4f5f6", "#d5d9dc"]} dark={["#dd2d12", "#ffffff", "#0e0f10", "#f3f4f5", "#b6bbc0", "#24272a", "#181a1c", "#3a3f43", "#ff8a70"]}>
      <header className={`${wrap} sticky top-0 z-40 flex h-20 items-center justify-between rounded-b-[2rem] bg-background`}><a href="#top" className={`rounded-xl text-3xl font-bold tracking-[-0.055em] ${focus}`}>Fixwright</a><NavLinks links={LINKS} /><div className="flex items-center gap-1"><Go href="tel:+4940000000" className="min-h-12 px-6 text-sm max-sm:hidden"><Phone size={16} aria-hidden="true" />040 000 000</Go><Menu links={LINKS} action="Book someone" /></div></header>
      <main>
        <Hero />
        <Jobs />
        <Van />
        <Cost />
        <Soon />
        <Yourself />
        <section className="px-4 sm:px-6"><div className="mx-auto grid max-w-[77rem] overflow-hidden rounded-[2.5rem] bg-primary text-primary-foreground lg:grid-cols-[1fr_1.3fr]"><Photo name="fix-man" tall alt="An older repairman in blue working at his bench" className="h-96 lg:h-auto lg:max-h-[44rem]" /><div className="flex flex-col justify-center p-6 sm:p-12 lg:p-16"><h2 className={h2}>What we will not do</h2><ul className="mt-10 divide-y divide-primary-foreground/30 text-xl font-medium sm:text-2xl">{["Say it is all rotten when it is one screw", "Come at four when we said nine", "Leave dust or an open wall over the weekend", "Work on gas. Your supplier has to do that"].map((line) => <li key={line} className="flex items-center gap-4 py-5"><X size={24} aria-hidden="true" className="shrink-0" />{line}</li>)}</ul></div></div></section>
        <section id="questions" className={`${wrap} grid gap-10 py-16 lg:grid-cols-[1fr_1.5fr] lg:py-24`}><Reveal><h2 className={`${h2} lg:sticky lg:top-28`}>Good questions</h2></Reveal><Faq items={FAQ} /></section>
        <section id="contact" className="px-4 pb-4 sm:px-6"><div className="mx-auto grid max-w-[77rem] gap-3 lg:grid-cols-[1.2fr_1fr]"><div className="rounded-[2.5rem] bg-card p-6 sm:p-12"><h2 className={h2}>Book someone</h2><p className="mb-8 mt-4 text-lg leading-7 text-secondary">A person picks up from 7 to 22, Sundays too.</p><Ask button="Book it" done={`We call you within the hour to agree on the exact time. You asked for the ${part.toLowerCase()}.`} text="What is broken? One sentence is enough." extra={<div className="sm:col-span-2"><p className="mb-2 text-sm font-medium">Best time</p><Picks label="Best time" value={part} onChange={setPart} options={["Morning", "Afternoon", "Evening"]} off="bg-muted text-foreground" /></div>} /></div><div className="relative min-h-96 overflow-hidden rounded-[2.5rem]"><Photo name="fix-paint" tall alt="A man painting a white wall beside blue tape" className="absolute inset-0" /></div></div></section>
      </main>
      <footer className="px-4 pb-4 sm:px-6"><div className="mx-auto max-w-[77rem] rounded-[2.5rem] bg-[#16181a] p-6 text-white sm:p-12"><p aria-hidden="true" className="text-[19vw] font-semibold leading-[0.85] tracking-[-0.07em] sm:text-[17vw] xl:text-[15rem]">Fixwright</p><div className="mt-10 flex flex-wrap justify-between gap-8"><nav aria-label="Footer" className="flex flex-wrap gap-x-6">{LINKS.map(([label, href]) => <a key={href} href={href} className="flex min-h-9 items-center font-semibold underline-offset-4 hover:underline">{label}</a>)}</nav><address className="not-italic leading-7">Werkhof 12, Hamburg. <a href="mailto:help@fixwright.example" className="font-semibold underline underline-offset-4">help@fixwright.example</a><br />A sample site with sample prices.</address></div></div></footer>
    </Site>
  );
}
