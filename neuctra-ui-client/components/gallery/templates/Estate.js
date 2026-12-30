"use client";

import { useState } from "react";
import { Hanken_Grotesk } from "next/font/google";
import { AnimatePresence, motion } from "framer-motion";
import { Slider } from "@neuctra/ui";
import { ArrowRight, Heart, X } from "lucide-react";
import { Ask, EASE, euro, Faq, focus, Go, Menu, Num, Photo, Picks, press, Reveal, Site, SPRING, Swap, wrap } from "./siteKit";

const font = Hanken_Grotesk({ subsets: ["latin"], display: "swap", preload: false });
const LINKS = [["Homes", "#homes"], ["Monthly cost", "#month"], ["Sell yours", "#sell"], ["Who we are", "#people"], ["Questions", "#questions"]];
const h2 = "text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-6xl";

// Each home: price, bedrooms, square metres, part of town, photos with alt text, one honest line.
const HOMES = {
  "Ivy House": [845000, 4, 168, "Oldgate", [["home-cottage", "A stone house covered in ivy behind pink roses"], ["home-sofa", "A living room with a grey corner sofa and high windows"]], "The ivy needs cutting twice a year. The previous owners never minded."],
  "Mill Terrace 9": [395000, 3, 104, "Millside", [["home-terrace", "Brick terraced houses with dark front doors"], ["home-stairs", "An open kitchen under a steel staircase with books"]], "Quiet street, thin wall on the left. The neighbour plays the cello, well."],
  "The Orchard": [520000, 3, 96, "Northfield", [["home-orchard", "A small red cottage between apple trees"], ["home-loft", "A living room under a sloping roof with a round rug"]], "Eleven apple trees and one bathroom. You will be busy in September."],
  "Block 12, fifth floor": [289000, 2, 68, "Harbour", [["home-block", "A brick apartment building with dark balconies"], ["home-green", "A dark kitchen with a green velvet sofa in front"]], "Evening sun on the balcony. The lift is slow."],
  "Corner Lane 1": [468000, 4, 132, "Northfield", [["home-corner", "A white and brick house with a red roof and a garage"], ["home-sofa", "A living room with a grey corner sofa and high windows"]], "Built in 2014, so nothing creaks. The garden is young."],
  "Pine Court": [1240000, 5, 246, "Oldgate", [["home-park", "A large white house behind a flowering garden and tall pines"], ["home-stairs", "An open kitchen under a steel staircase with books"]], "The garden is the reason to buy it, and the work that comes with it."],
  "Slate House": [610000, 3, 121, "Millside", [["home-lawn", "A grey modern house with tall windows on a green lawn"], ["home-green", "A dark kitchen with a green velvet sofa in front"]], "Warm in winter, low bills. Some people find it too tidy."],
  "Printworks loft": [345000, 1, 88, "Harbour", [["home-arches", "A loft with arched windows, plants and a yellow sofa"], ["home-loft", "A living room under a sloping roof with a round rug"]], "One huge room. Doors are not its strong point.", ["Arches", "Living"]],
  "Terrace Pool Villa": [980000, 4, 210, "Northfield", [["home-pool", "A modern house with a wooden wall and a blue pool"], ["home-sofa", "A living room with a grey corner sofa and high windows"]], "The pool is eleven metres. Heating it costs about 90 euros a month."],
};
const BUDGETS = [[400000, "Up to 400,000"], [650000, "Up to 650,000"], [1300000, "Any price"]];
const AREAS = { Harbour: 4300, Millside: 4100, Northfield: 3900, Oldgate: 5000 };
const SELL = [["Day 1", "We walk through", "One hour, one agent, one honest price. You get it in writing the next morning."], ["Week 2", "Photos and plans", "A photographer, a floor plan, and a list of what is wrong with the house. Buyers find it anyway."], ["Week 3", "Visits on one Saturday", "Everybody comes on the same day. You go out for lunch, we do the talking."], ["Week 5", "You choose", "All offers side by side. The highest one is not always the safest, and we tell you why."]];
const FAQ = [["What does it cost to buy through you?", "Nothing. The seller pays us 1.4 percent, and only when the house is sold."], ["Can I see a home this week?", "Yes. Most visits happen within two days, also in the evening and on Saturday."], ["Do you tell me what is wrong with it?", "That is the line under every home. The full survey is in the papers you get before the visit."], ["How do offers work?", "You send one offer in writing. We do not run phone auctions and we never tell you a number that nobody offered."], ["Do you rent out homes too?", "No. We sell about sixty homes a year and know every one of them."]];
const spec = ([, rooms, size, area]) => `${rooms} ${rooms > 1 ? "bedrooms" : "bedroom"}, ${size} m², ${area}`;

function Hero({ filter, setFilter, many }) {
  return (
    <section className="px-4 pt-4 sm:px-6"><div className="mx-auto flex h-[calc(100svh-6.5rem)] sm:h-[calc(100svh-9rem)] max-h-[48rem] min-h-[34rem] max-w-[77rem] flex-col gap-3 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
      <div className="flex flex-col justify-between gap-5 rounded-[2rem] bg-primary p-6 text-primary-foreground sm:rounded-[2.5rem] sm:p-9"><h1 className="text-balance text-[clamp(2.6rem,5.6vw,5rem)] font-semibold leading-[0.94] tracking-[-0.055em]">Houses and flats for sale in Alderhaven</h1>
        <div className="grid gap-4 sm:gap-6"><div><p className="mb-2 font-semibold">Bedrooms, at least</p><Picks label="Bedrooms, at least" value={filter.rooms} onChange={(rooms) => setFilter({ ...filter, rooms })} options={[1, 2, 3, 4, 5]} chip="h-12 flex-1 rounded-2xl text-lg font-semibold" on="bg-primary-foreground text-primary" off="bg-primary-foreground/15 text-primary-foreground" /></div>
          <div className="max-sm:hidden"><p className="mb-2 font-semibold">Budget in euros</p><Picks label="Budget in euros" value={filter.budget} onChange={(budget) => setFilter({ ...filter, budget })} options={BUDGETS} chip="min-h-11 rounded-2xl px-4 font-semibold" on="bg-primary-foreground text-primary" off="bg-primary-foreground/15 text-primary-foreground" /></div>
          <Go href="#homes" className="bg-primary-foreground! text-primary!"><span aria-live="polite">{many ? `Show ${many} ${many > 1 ? "homes" : "home"}` : "Nothing fits yet"}</span> <ArrowRight size={18} aria-hidden="true" /></Go></div></div>
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-[2rem] sm:rounded-[2.5rem]"><motion.img initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 1.6, ease: EASE }} src="/gallery/photos/home-view.webp" alt="A pool terrace high above the town at sunset" width={1800} height={1200} fetchPriority="high" className="size-full object-cover" /><p className="absolute bottom-3 left-3 rounded-[1.25rem] bg-background px-5 py-3 font-semibold max-sm:text-sm sm:bottom-4 sm:left-4">Sold in May, after nine days</p></div>
    </div></section>
  );
}

function Home({ name, saved, onSave, onCost, order }) {
  const [inside, setInside] = useState(false);
  const home = HOMES[name];
  const [photo, alt] = home[4][inside ? 1 : 0];
  return (
    <motion.li layout initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.2 } }} transition={{ duration: 0.5, delay: order * 0.03, ease: EASE }} className="flex flex-col rounded-[2.25rem] bg-card p-2">
      <div className="relative"><Swap name={photo} alt={alt} className="h-64 rounded-[1.75rem]" />
        <button type="button" aria-pressed={saved} aria-label={`Save ${name}`} onClick={onSave} className={`absolute right-3 top-3 grid size-12 cursor-pointer place-items-center rounded-full bg-background ${press} ${focus}`}><motion.span animate={{ scale: saved ? [1, 1.35, 1] : 1 }} transition={{ duration: 0.35 }}><Heart size={21} aria-hidden="true" className={`transition-colors duration-300 ${saved ? "fill-primary text-primary" : "fill-transparent"}`} /></motion.span></button>
        <Picks className="absolute bottom-3 left-3 rounded-full bg-background p-1" label={`Photos of ${name}`} value={inside} onChange={setInside} options={(home[6] ?? ["Outside", "Inside"]).map((label, index) => [index === 1, label])} chip="min-h-9 rounded-full px-4 text-sm font-semibold" off="" /></div>
      <div className="flex flex-1 flex-col p-4 sm:p-5"><p className="text-3xl font-semibold tracking-[-0.04em] tabular-nums">{euro(home[0])}</p><h3 className="mt-1 text-xl font-semibold tracking-[-0.02em]">{name}</h3><p className="text-secondary">{spec(home)}</p><p className="mt-4 flex-1 leading-6">{home[5]}</p><button type="button" onClick={onCost} className={`mt-5 flex min-h-12 cursor-pointer items-center justify-between rounded-full bg-background px-5 font-semibold transition-colors hover:bg-muted ${focus}`}>What is that a month?<ArrowRight size={18} aria-hidden="true" /></button></div>
    </motion.li>
  );
}

function Homes({ filter, setFilter, shown, saved, setSaved, onCost }) {
  const [mine, setMine] = useState(false);
  const only = mine && saved.length > 0;
  const list = only ? saved : shown;
  return (
    <section id="homes" className={`${wrap} py-16 lg:py-24`}><div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-5"><h2 className={h2}>{only ? "The ones you like" : "For sale now"}</h2><button type="button" aria-pressed={only} disabled={!saved.length} onClick={() => setMine(!mine)} className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-full px-6 font-semibold disabled:cursor-not-allowed disabled:text-secondary ${press} ${focus} ${only ? "bg-foreground text-background" : "bg-card"}`}><Heart size={18} aria-hidden="true" />Saved <span className="tabular-nums">{saved.length}</span></button></div>
      <div className={`mt-7 flex flex-wrap gap-x-8 gap-y-3 transition-opacity duration-300 ${only ? "pointer-events-none opacity-40" : ""}`} inert={only}><Picks label="Bedrooms, at least" value={filter.rooms} onChange={(rooms) => setFilter({ ...filter, rooms })} options={[1, 2, 3, 4, 5].map((rooms) => [rooms, `${rooms}+`])} /><Picks label="Budget in euros" value={filter.budget} onChange={(budget) => setFilter({ ...filter, budget })} options={BUDGETS} /></div>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"><AnimatePresence mode="popLayout" initial={false}>{list.map((name, order) => <Home key={name} name={name} order={order} saved={saved.includes(name)} onSave={() => setSaved(saved.includes(name) ? saved.filter((item) => item !== name) : [...saved, name])} onCost={() => onCost(name)} />)}</AnimatePresence>{list.length > 0 && <motion.li layout className={`flex flex-col justify-between gap-8 rounded-[2.25rem] bg-primary p-6 text-primary-foreground sm:p-8 ${list.length % 2 ? "" : "sm:max-lg:col-span-2"} ${["lg:col-span-3 lg:flex-row lg:items-center", "lg:col-span-2", ""][list.length % 3]}`}><p className="text-balance text-3xl font-semibold leading-[1.05] tracking-[-0.04em] sm:text-4xl">Not the right one? Tell us what you want and we call before it is online.</p><Go className="shrink-0 self-start bg-primary-foreground! text-primary! lg:self-auto lg:justify-self-start">Tell us</Go></motion.li>}</ul>
      {!list.length && <div className="grid min-h-80 place-items-center rounded-[2.5rem] bg-card p-8 text-center"><div><p className="text-2xl font-semibold tracking-[-0.03em]">No home like that right now</p><button type="button" onClick={() => setFilter({ rooms: 1, budget: 1300000 })} className={`mt-4 min-h-12 cursor-pointer rounded-full bg-primary px-6 font-semibold text-primary-foreground ${press} ${focus}`}>Show all homes</button></div></div>}</section>
  );
}

/** A normal annuity loan: the same amount every month until it is paid. */
function loan(amount, rate, years) {
  const month = rate / 1200;
  return amount * month / (1 - (1 + month) ** (-years * 12));
}

function Month({ name, setName }) {
  const [{ down, rate, years }, setTerms] = useState({ down: 20, rate: 3.6, years: 30 });
  const set = (part) => setTerms((now) => ({ ...now, ...part }));
  const home = HOMES[name];
  const own = home[0] * down / 100;
  const amount = home[0] - own;
  const monthly = loan(amount, rate, years);
  const interest = monthly * years * 12 - amount;
  return (
    <section id="month" className="px-4 sm:px-6"><div className="mx-auto grid max-w-[77rem] gap-3 rounded-[2.5rem] bg-[#2a1a15] p-3 text-white lg:grid-cols-[1fr_1.15fr]"><div className="relative min-h-80 overflow-hidden rounded-[2rem]"><Swap name={home[4][0][0]} alt={home[4][0][1]} className="absolute! inset-0" /><label className="absolute inset-x-3 bottom-3 rounded-[1.5rem] bg-white px-5 py-3 text-[#2a1a15]"><span className="text-sm font-medium">Home</span><select value={name} onChange={(event) => setName(event.target.value)} className="block min-h-9 w-full cursor-pointer bg-white text-xl font-semibold tracking-[-0.02em] outline-offset-8">{Object.keys(HOMES).map((option) => <option key={option}>{option}</option>)}</select></label></div>
      <div className="flex flex-col gap-9 px-3 py-7 sm:p-9"><h2 className={h2}>What it costs a month</h2><p className="text-[clamp(4.5rem,9vw,8rem)] font-semibold leading-[0.8] tracking-[-0.065em]"><Num value={monthly} format={euro} /></p>
        <div className="grid gap-6 [--color-foreground:#fff] [--color-muted-foreground:#fff] [--color-secondary:#fff] [--foreground:#fff] [--muted:#5b4039] [--muted-foreground:#fff] [--primary:#ffb59e]"><Slider label="Your own money" min={5} max={60} step={5} value={down} onChange={(value) => set({ down: value })} showValue formatValue={(value) => `${value}%`} /><Slider label="Interest a year" min={1} max={8} step={0.1} value={rate} onChange={(value) => set({ rate: value })} showValue formatValue={(value) => `${value.toFixed(1)}%`} /><Slider label="Years to pay" min={10} max={35} step={1} value={years} onChange={(value) => set({ years: value })} showValue formatValue={(value) => `${value}`} /></div>
        <div><div aria-hidden="true" className="flex h-5 gap-1.5">{[[own, "bg-white"], [amount, "bg-[#ffb59e]"], [interest, "bg-[#8b6258]"]].map(([value, tone]) => <motion.span key={tone} initial={false} animate={{ flexGrow: value }} transition={SPRING} className={`min-w-2 basis-0 rounded-full ${tone}`} />)}</div><ul className="mt-4 grid gap-x-6 gap-y-1 sm:grid-cols-3">{[["You bring", own], ["The bank lends", amount], ["Interest in all", interest]].map(([label, value]) => <li key={label} className="flex justify-between gap-3 sm:block"><span>{label}</span><b className="font-semibold tabular-nums sm:block sm:text-xl">{euro(value)}</b></li>)}</ul><p className="mt-5 text-sm">An estimate, not an offer. Taxes and the notary come on top.</p></div></div></div></section>
  );
}

function Sell() {
  const [area, setArea] = useState("Millside");
  const [size, setSize] = useState(110);
  const [state, setState] = useState("Good");
  const [step, setStep] = useState(0);
  const middle = AREAS[area] * size * { "Needs work": 0.84, Good: 1, "Just done": 1.1 }[state];
  const round = (value) => euro(Math.round(value / 5000) * 5000);
  return (
    <section id="sell" className={`${wrap} py-16 lg:py-24`}><Reveal><h2 className={`${h2} max-w-4xl`}>What is your own home worth?</h2></Reveal>
      <div className="mt-10 grid gap-3 lg:grid-cols-2"><div className="flex flex-col justify-between gap-8 rounded-[2.5rem] bg-card p-6 sm:p-10"><Picks label="Part of town" value={area} onChange={setArea} options={Object.keys(AREAS)} off="bg-background text-foreground" /><Slider label="Size" min={35} max={260} step={5} value={size} onChange={setSize} showValue size="lg" formatValue={(value) => `${value} m²`} /><Picks label="Condition" value={state} onChange={setState} options={["Needs work", "Good", "Just done"]} off="bg-background text-foreground" />
        <p className="text-[clamp(1.9rem,4.2vw,3.4rem)] font-semibold leading-none tracking-[-0.05em]"><Num value={middle * 0.95} format={round} /> to <Num value={middle * 1.05} format={round} /></p><p className="-mt-4 text-secondary">Based on sample prices for each part of town. A visit makes it exact.</p></div>
        <ol className="grid gap-2">{SELL.map(([when, title, text], index) => { const on = step === index; return <li key={when}><button type="button" aria-expanded={on} onClick={() => setStep(index)} className={`w-full cursor-pointer rounded-[2rem] p-5 text-left transition-colors duration-500 sm:px-8 sm:py-6 ${focus} ${on ? "bg-primary text-primary-foreground" : "bg-card hover:bg-muted"}`}><span className="flex items-baseline gap-5"><span className="w-16 shrink-0 font-medium">{when}</span><b className="text-xl font-semibold tracking-[-0.03em] sm:text-2xl">{title}</b></span><span className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}><span aria-hidden={!on} className="overflow-hidden text-lg leading-7 sm:pl-21"><span className="block pt-2">{text}</span></span></span></button></li>; })}</ol></div></section>
  );
}

export default function Estate() {
  const [filter, setFilter] = useState({ rooms: 2, budget: 650000 });
  const [saved, setSaved] = useState([]);
  const [name, setName] = useState("Mill Terrace 9");
  const shown = Object.keys(HOMES).filter((home) => HOMES[home][1] >= filter.rooms && HOMES[home][0] <= filter.budget);
  const cost = (home) => { setName(home); document.getElementById("month").scrollIntoView(); };
  return (
    <Site font={font} light={["#a33a1e", "#ffffff", "#ffffff", "#241915", "#65564f", "#ebe4e1", "#f6f2f0", "#dacfca"]} dark={["#ca4825", "#ffffff", "#12100f", "#f7f2f0", "#c0b3ad", "#322925", "#1f1a18", "#4b3f3a", "#ffae95"]}>
      <header className="sticky top-0 z-40 bg-background sm:-top-10"><div className="bg-[#2a1a15] text-sm text-white max-sm:hidden"><div className={`${wrap} flex h-10 items-center justify-between`}><span>Market Square 7, open until 18:00</span><a href="tel:+31000000000" className="font-semibold underline-offset-4 hover:underline">000 000 0000</a></div></div><div className="border-b-2 border-foreground"><div className={`${wrap} flex h-18 items-stretch gap-8`}><a href="#top" className={`flex items-center text-2xl font-bold tracking-[-0.045em] ${focus}`}>Doorstead</a><nav aria-label="Main" className="hidden items-stretch gap-1 lg:flex">{LINKS.map(([label, href]) => <a key={href} href={href} className={`relative flex items-center px-3 font-medium after:absolute after:inset-x-3 after:bottom-0 after:h-1.5 after:origin-bottom after:scale-y-0 after:rounded-t-full after:bg-primary after:transition-transform after:duration-300 hover:after:scale-y-100 ${focus}`}>{label}</a>)}</nav><div className="ml-auto flex items-center gap-3"><a href="#contact" aria-label={`Saved homes: ${saved.length}. Plan a visit`} className={`flex min-h-11 items-center gap-2 rounded-xl px-3 font-semibold hover:bg-muted ${focus}`}><Heart size={20} aria-hidden="true" className={saved.length ? "fill-primary text-primary" : ""} /><span className="tabular-nums">{saved.length}</span></a><Menu side="right" links={LINKS} action="Plan a visit" className="-mr-2" /><a href="#sell" className={`flex min-h-11 items-center rounded-xl border-2 border-foreground px-4 font-semibold transition-colors duration-300 hover:bg-foreground hover:text-background max-lg:hidden ${focus}`}>Sell your home</a></div></div></div></header>
      <main>
        <Hero filter={filter} setFilter={setFilter} many={shown.length} />
        <Homes {...{ filter, setFilter, shown, saved, setSaved }} onCost={cost} />
        <Month name={name} setName={setName} />
        <Sell />
        <section id="people" className="px-4 sm:px-6"><div className="mx-auto grid max-w-[77rem] overflow-hidden rounded-[2.5rem] bg-card lg:grid-cols-[1fr_1.4fr]"><Photo name="home-agent" tall alt="A smiling man in a dark suit holding out a set of keys" className="h-[26rem] lg:h-[40rem]" /><div className="flex flex-col justify-center p-6 sm:p-12 lg:p-16"><h2 className={h2}>One person from the first call to the keys</h2><p className="mt-6 max-w-xl text-lg leading-7 text-secondary">Tomas Brandt has sold homes in Alderhaven for fourteen years. He answers his own phone, and he will talk you out of a house if the roof is bad.</p><dl className="mt-10 grid grid-cols-3 gap-4 border-t border-border pt-7">{[["61", "homes sold last year"], ["23", "days until sold"], ["1.4%", "paid by the seller"]].map(([value, label]) => <div key={label} className="flex flex-col-reverse justify-end"><dt className="leading-5 text-secondary">{label}</dt><dd className="text-4xl font-semibold tracking-[-0.05em] sm:text-6xl">{value}</dd></div>)}</dl></div></div></section>
        <section id="questions" className={`${wrap} grid gap-10 py-16 lg:grid-cols-[1.5fr_1fr] lg:py-24`}><Faq items={FAQ} className="max-lg:order-2" /><Reveal><h2 className={`${h2} lg:sticky lg:top-28`}>Questions we get at the door</h2></Reveal></section>
        <section id="contact" className="px-4 pb-4 sm:px-6"><div className="mx-auto grid max-w-[77rem] gap-8 rounded-[2.5rem] bg-card p-6 sm:p-12 lg:grid-cols-2 lg:gap-16"><div className="flex flex-col justify-between gap-8"><div><h2 className={h2}>Plan a visit</h2><p className="mt-4 text-lg leading-7 text-secondary">{saved.length ? "We bring the keys for these homes." : "Save a home above and it shows up here, or just write to us."}</p></div><ul className="grid gap-2"><AnimatePresence initial={false}>{saved.map((home) => <motion.li key={home} layout initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.4, ease: EASE }} className="flex items-center gap-4 rounded-[1.5rem] bg-background p-2"><img src={`/gallery/photos/${HOMES[home][4][0][0]}.webp`} alt="" loading="lazy" className="size-16 rounded-2xl object-cover" /><span className="flex-1 font-semibold">{home}<span className="block font-normal text-secondary">{euro(HOMES[home][0])}</span></span><button type="button" aria-label={`Remove ${home}`} onClick={() => setSaved(saved.filter((item) => item !== home))} className={`grid size-11 cursor-pointer place-items-center rounded-full hover:bg-muted ${focus}`}><X size={18} aria-hidden="true" /></button></motion.li>)}</AnimatePresence></ul>{!saved.length && <Photo name="home-loft" alt="A living room under a sloping roof with a round rug" className="h-64 rounded-[2rem] lg:h-80" />}</div><Ask button="Ask for a visit" done="Tomas calls you today to find a time that suits you." text="When can you come?" /></div></section>
      </main>
      <footer className="mt-12 border-t-2 border-foreground lg:mt-20"><div className={`${wrap} grid gap-x-6 gap-y-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr] lg:py-16`}><div className="flex items-center gap-4 self-start sm:max-lg:col-span-2"><img src="/gallery/photos/home-agent.webp" alt="" loading="lazy" className="size-20 rounded-2xl object-cover object-[50%_12%]" /><p className="leading-6">Tomas Brandt<br /><a href="tel:+31000000000" className="text-xl font-semibold underline underline-offset-4">000 000 0000</a></p></div>
        <div><h2 className="font-semibold">Homes by area</h2><ul className="mt-3">{Object.keys(AREAS).map((area) => <li key={area}><a href="#homes" onClick={() => setFilter({ rooms: 1, budget: 1300000 })} className="flex min-h-9 items-center text-secondary hover:text-foreground hover:underline">{area}, {Object.values(HOMES).filter((home) => home[3] === area).length} for sale</a></li>)}</ul></div>
        <nav aria-label="Footer"><h2 className="font-semibold">On this page</h2><ul className="mt-3">{LINKS.map(([label, href]) => <li key={href}><a href={href} className="flex min-h-9 items-center text-secondary hover:text-foreground hover:underline">{label}</a></li>)}</ul></nav>
        <address className="not-italic"><h2 className="font-semibold">The office</h2><p className="mt-4 leading-7 text-secondary">Market Square 7<br />Alderhaven<br />Monday to Saturday, 9 to 18</p><a href="mailto:keys@doorstead.example" className="flex min-h-9 items-center font-semibold underline underline-offset-4">keys@doorstead.example</a></address></div>
        <div className="border-t border-border"><div className={`${wrap} flex flex-wrap justify-between gap-2 py-5 text-sm text-secondary`}><span>Doorstead Estate Agents</span><span>A sample site with sample homes and prices.</span></div></div></footer>
    </Site>
  );
}
