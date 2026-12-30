"use client";

import { useState } from "react";
import { Gabarito } from "next/font/google";
import { AnimatePresence, motion } from "framer-motion";
import { Input } from "@neuctra/ui";
import { ArrowUpRight, Check, Heart, Phone, TextAlignEnd, X } from "lucide-react";
import { Ask, EASE, euro, Faq, focus, Num, Photo, Picks, press, Reveal, Site, SPRING, wrap } from "./siteKit";
import { Pop } from "./sheetKit";

const font = Gabarito({ subsets: ["latin"], display: "swap", preload: false });
const LINKS = [["Where it goes", "#money"], ["Kitchens", "#kitchens"], ["Lend a hand", "#shifts"], ["Questions", "#questions"]];
const h2 = "text-balance text-4xl font-bold leading-[1.02] tracking-[-0.035em] sm:text-6xl";
const MEAL = 2.5;

// Name, raised, goal, photo, alt text, what the money is for.
const KITCHENS = [["Harbour Street", 8350, 12000, "aid-kitchen", "Two people talking in a warm kitchen while one washes up", "A second oven, so lunch is ready at twelve and not at two."], ["The food van", 15200, 18000, "aid-van", "A smiling volunteer carrying a food box beside a white van", "Fuel and tyres for the round through the villages."], ["Saturday boxes", 4100, 9000, "aid-sort", "Three volunteers sorting donation boxes at a table", "Eighty boxes a week for families who cook at home."], ["Bread school", 2600, 6500, "aid-dough", "Hands rolling out dough on a floured board", "Flour, yeast and a teacher for twelve beginners."]];
const SPLIT = [["Food", 71, "Bought in bulk, mostly from farms within an hour."], ["Kitchens and vans", 19, "Rent, gas, repairs and fuel."], ["Two salaries", 8, "One cook, one person who plans the shifts."], ["Office", 2, "Bank fees and stamps."]];
const DAYS = ["Mon", "Wed", "Fri", "Sat"];
const SHIFTS = [["Cook", "9 to 12", [2, 0, 1, 4]], ["Serve", "12 to 15", [3, 1, 0, 2]], ["Drive", "16 to 19", [1, 2, 1, 0]]];
const FAQ = [["Do I get a receipt for my taxes?", "Yes, by email the same minute, and one letter for the whole year in January."], ["Can I stop a monthly gift?", "Any time, with one click in the email. We do not call to change your mind."], ["Can I bring food instead?", "Dry food and tins, every Friday from 10 to 16. For fresh food please call first."], ["Who can come and eat?", "Everyone. Nobody has to show papers or explain anything."], ["Can our company help?", "Gladly. Teams of up to eight can take a whole Saturday."]];

/** once a month or once, how much, and for which kitchen. The meals follow the amount. */
function Give({ cause, setCause }) {
  const [often, setOften] = useState("Once");
  const [amount, setAmount] = useState(25);
  const [done, setDone] = useState(false);
  const meals = Math.floor(amount / MEAL);
  return (
    <div id="give" className="rounded-[2rem] bg-card p-5 sm:p-8">
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <motion.div key="done" role="status" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, ease: EASE }} className="flex min-h-[27rem] flex-col items-center justify-center text-center"><img src="/gallery/photos/aid-bread.webp" alt="Two hands sharing a dark loaf of bread" className="size-40 rounded-full object-cover" /><p className="mt-6 text-4xl font-bold tracking-tight">Thank you!</p><p className="mt-2 max-w-xs text-lg leading-7 text-secondary">That is {meals} warm {meals === 1 ? "meal" : "meals"} for {cause}. The receipt is on its way.</p><button type="button" onClick={() => setDone(false)} className={`mt-6 min-h-12 cursor-pointer rounded-full border border-border px-6 font-semibold ${press} ${focus}`}>Give again</button></motion.div>
        ) : (
          <motion.form key="form" exit={{ opacity: 0 }} transition={{ duration: 0.15 }} onSubmit={(event) => { event.preventDefault(); setDone(true); }}>
            <div role="group" aria-label="How often" className="grid grid-cols-2 rounded-full bg-muted p-1">{["Once", "Every month"].map((label) => <button key={label} type="button" aria-pressed={often === label} onClick={() => setOften(label)} className={`relative isolate min-h-12 cursor-pointer rounded-full text-lg font-semibold ${focus}`}>{often === label && <motion.span layoutId="often" transition={SPRING} aria-hidden="true" className="absolute inset-0 -z-10 rounded-full bg-card" />}{label}</button>)}</div>
            <div className="mt-4"><Input label="Amount in euros" type="number" min={1} max={5000} required value={amount || ""} onChange={(event) => setAmount(Number(event.target.value))} inputClassName="h-16 rounded-2xl! text-3xl! font-bold tabular-nums" /></div><Picks className="mt-3 grid grid-cols-4" label="Quick amounts" value={amount} onChange={setAmount} options={[10, 25, 50, 100]} chip="min-h-12 rounded-full text-lg font-semibold" off="bg-muted" />
            <fieldset className="mt-5"><legend className="mb-2 font-semibold">For</legend><Picks label="Kitchen" value={cause} onChange={setCause} options={KITCHENS.map(([name]) => name)} chip="min-h-11 rounded-full px-4 font-semibold" off="bg-muted" /></fieldset>
            <button type="submit" className={`mt-6 flex min-h-16 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary text-xl font-bold text-primary-foreground ${press} ${focus}`}><Heart size={21} aria-hidden="true" />Give {euro(amount)}{often === "Once" ? "" : " a month"}</button><p aria-live="polite" className="mt-4 text-center text-secondary">Pays for {meals} warm {meals === 1 ? "meal" : "meals"}</p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

function Money() {
  const [on, setOn] = useState(0);
  return (
    <section id="money" className={`${wrap} py-20 lg:py-28`}><div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end"><h2 className={`${h2} max-w-3xl`}>Where one hundred euros go</h2><p aria-live="polite" className="max-w-sm text-lg leading-7 text-secondary lg:min-h-14">{SPLIT[on][2]}</p></div>
      <div className="mt-10 flex flex-col gap-2 lg:h-80 lg:flex-row">{SPLIT.map(([name, share, text], order) => <button key={name} type="button" aria-pressed={on === order} aria-label={`${name}, ${share} euros. ${text}`} onClick={() => setOn(order)} onPointerEnter={(event) => event.pointerType === "mouse" && setOn(order)} style={{ flexGrow: Math.max(share, 11) }} className={`flex min-h-24 cursor-pointer flex-col justify-between rounded-[1.75rem] p-5 text-left transition-colors duration-500 lg:min-w-0 lg:basis-0 lg:p-7 ${focus} ${on === order ? "bg-primary text-primary-foreground" : "bg-card"}`}><span className="text-lg font-semibold leading-6">{name}</span><span className="text-5xl font-bold tracking-[-0.05em] lg:text-6xl">{share}</span></button>)}</div></section>
  );
}

function Kitchens({ setCause }) {
  return (
    <section id="kitchens" className="bg-card"><div className={`${wrap} py-20 lg:py-28`}><Reveal><h2 className={`${h2} mx-auto max-w-3xl text-center`}>Four kitchens that need something now</h2></Reveal>
      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-start">{KITCHENS.map(([name, raised, goal, photo, alt, text], order) => <Reveal as="li" key={name} order={order} className={order % 2 ? "lg:mt-20" : ""}><Photo name={photo} alt={alt} className="h-80 rounded-[2rem]" /><div className="relative z-10 mx-2 -mt-16 rounded-[1.5rem] bg-background p-5"><h3 className="text-2xl font-bold tracking-tight">{name}</h3><p className="mt-2 leading-6 text-secondary lg:min-h-18">{text}</p><div role="progressbar" aria-label={`${name}, money raised`} aria-valuenow={Math.round((raised / goal) * 100)} aria-valuemin={0} aria-valuemax={100} className="mt-4 h-2 overflow-hidden rounded-full bg-muted"><motion.div initial={{ scaleX: 0 }} whileInView={{ scaleX: raised / goal }} viewport={{ once: true }} transition={{ duration: 1.2, delay: 0.2, ease: EASE }} className="h-full origin-left bg-primary" /></div><p className="mt-3 flex justify-between font-semibold tabular-nums"><span>{euro(raised)}</span><span className="text-secondary">of {euro(goal)}</span></p>
        <a href="#give" onClick={() => setCause(name)} className={`mt-4 flex min-h-12 items-center justify-between rounded-full bg-primary pl-5 pr-1.5 font-bold text-primary-foreground ${press} ${focus}`}>Give to this one<span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-primary-foreground text-primary"><ArrowUpRight size={18} /></span></a></div></Reveal>)}</ul></div></section>
  );
}

function Shifts() {
  const [mine, setMine] = useState([]);
  return (
    <section id="shifts" className={`${wrap} py-20 lg:py-28`}><div className="grid gap-4 lg:grid-cols-[1fr_1.5fr]"><div className="relative min-h-96 overflow-hidden rounded-[2rem]"><Photo name="aid-pack" alt="Volunteers packing vegetables into cardboard boxes" className="absolute inset-0" /></div>
      <div className="rounded-[2rem] bg-card p-5 sm:p-10"><h2 className={h2}>Give three hours instead</h2><p className="mt-4 text-lg leading-7 text-secondary">Press a shift that still has room. No experience needed.</p>
        <div className="mt-8 grid grid-cols-[4.5rem_repeat(4,minmax(0,1fr))] gap-1.5 sm:grid-cols-[7rem_repeat(4,minmax(0,1fr))] sm:gap-2"><span />{DAYS.map((day) => <span key={day} className="pb-1 text-center font-semibold">{day}</span>)}{SHIFTS.map(([job, hours, room]) => <div key={job} className="contents"><span className="self-center leading-5"><b className="block text-lg">{job}</b><span className="text-sm text-secondary">{hours}</span></span>{room.map((left, order) => { const key = `${job} on ${DAYS[order]}`; const on = mine.includes(key); return <button key={key} type="button" aria-pressed={on} aria-label={`${key}, ${left ? `${left} places left` : "full"}`} disabled={!left} onClick={() => setMine(on ? mine.filter((item) => item !== key) : [...mine, key])} className={`grid min-h-20 cursor-pointer place-items-center rounded-2xl text-2xl font-bold transition-colors disabled:cursor-not-allowed disabled:bg-transparent disabled:text-base disabled:font-semibold disabled:text-secondary ${press} ${focus} ${on ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{on ? <Check size={26} aria-hidden="true" /> : left || "Full"}</button>; })}</div>)}</div>
        <div className="mt-6 flex min-h-14 flex-wrap items-center justify-between gap-4"><p aria-live="polite" className="text-lg font-semibold">{mine.length ? mine.join(", ") : "Nothing chosen yet"}</p>{mine.length > 0 && <a href="#contact" className={`grid min-h-13 place-items-center rounded-full bg-primary px-6 font-bold text-primary-foreground ${press} ${focus}`}>Tell us your name</a>}</div></div></div></section>
  );
}

export default function Charity() {
  const [cause, setCause] = useState(KITCHENS[0][0]);
  const round = `grid size-12 place-items-center rounded-full border border-foreground/25 ${press} ${focus}`;
  return (
    <Site font={font} offset="1.5rem" light={["#1a7a35", "#ffffff", "#f8ecd8", "#17130d", "#625441", "#efe0c6", "#ffffff", "#d9c6a6"]} dark={["#1c853a", "#ffffff", "#17130d", "#fbf3e6", "#c9b99f", "#352c20", "#241e15", "#4a3e2d", "#6fd88c"]}>
      <header className={`${wrap} relative z-40`}><div className="flex h-24 items-center justify-between"><a href="#top" className={`flex items-center gap-3 rounded-full text-2xl font-bold tracking-tight ${focus}`}><span aria-hidden="true" className="relative grid size-11 place-items-center rounded-full bg-primary text-primary-foreground"><span className="size-6 rounded-full border-3 border-current" /></span>Full Table</a>
        <nav aria-label="Main" className="hidden gap-8 lg:flex">{LINKS.map(([label, href]) => <a key={href} href={href} className={`flex min-h-11 items-center text-lg font-semibold underline-offset-8 hover:underline ${focus}`}>{label}</a>)}</nav>
        <div className="flex items-center gap-2"><a href="tel:+3530000000" aria-label="Call us" className={`${round} max-sm:hidden`}><Phone size={19} aria-hidden="true" /></a><a href="#give" className={`grid h-12 place-items-center rounded-full bg-foreground px-6 text-lg font-bold text-background ${press} ${focus}`}>Give</a>
          <Pop label="Menu" side="bottom" size="auto" button={`${round} lg:hidden`} icon={<TextAlignEnd size={20} aria-hidden="true" />} panel="rounded-t-[2rem] bg-background text-foreground">{(go, close) => <div className="p-4 pb-8"><div className="flex items-center justify-between pb-4 pl-2 text-2xl font-bold">Full Table<button type="button" aria-label="Close menu" onClick={close} className={`${round} cursor-pointer`}><X size={20} aria-hidden="true" /></button></div><nav aria-label="Menu" className="grid grid-cols-2 gap-2">{LINKS.map(([label, href]) => <a key={href} href={href} onClick={go} className={`flex min-h-28 flex-col justify-between rounded-[1.5rem] bg-card p-4 text-xl font-bold leading-6 ${focus}`}><ArrowUpRight size={20} aria-hidden="true" className="self-end" />{label}</a>)}</nav></div>}</Pop></div></div></header>
      <main>
        <section className={wrap}><div className="grid gap-4 lg:grid-cols-[1.45fr_1fr]"><div className="relative min-h-[26rem] overflow-hidden rounded-[2rem] bg-[#4d5055] text-white"><motion.img initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 1.6, ease: EASE }} src="/gallery/photos/aid-hero.webp" alt="Two volunteers checking boxes full of vegetables" width={1800} height={1200} fetchPriority="high" className="absolute inset-0 size-full object-cover object-[60%_100%]" /><div aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-[#26282b]/80 via-[#26282b]/35 to-transparent" /><div className="relative p-6 sm:p-10"><h1 className="max-w-2xl text-balance text-[clamp(2.9rem,5.6vw,5.4rem)] font-bold leading-[0.95] tracking-[-0.045em]">Warm meals for anyone who is hungry in Dublin</h1></div></div><Give cause={cause} setCause={setCause} /></div></section>
        <Money />
        <Kitchens setCause={setCause} />
        <Shifts />
        <section id="questions" className={`${wrap} pb-20 lg:pb-28`}><Reveal><h2 className={`${h2} text-center`}>Fair questions</h2></Reveal><Faq items={FAQ} className="mx-auto mt-10 max-w-4xl" item="rounded-[1.75rem] bg-card" /></section>
        <section id="contact" className={`${wrap} pb-20`}><div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]"><div className="rounded-[2rem] bg-card p-6 sm:p-10"><h2 className={h2}>Come and help</h2><p className="mb-8 mt-4 text-lg leading-7 text-secondary">Tell us who you are. We answer the same day, also on Sundays.</p><Ask button="Send" done="Somebody from the kitchen writes back today." text="Which day suits you?" /></div><div className="relative min-h-80 overflow-hidden rounded-[2rem]"><Photo name="aid-carry" alt="A volunteer holding a box marked food" className="absolute inset-0" /></div></div></section>
      </main>
      <footer className="bg-card text-center"><div className={`${wrap} flex flex-col items-center py-16`}><img src="/gallery/photos/aid-bread.webp" alt="" loading="lazy" className="size-36 rounded-full object-cover" /><p className="mt-7 text-4xl font-bold tracking-[-0.035em] sm:text-6xl">Lunch is at twelve. Come hungry.</p><address className="mt-5 text-lg not-italic text-secondary">14 Harbour Street, Dublin. Every day except Sunday.</address><ul className="mt-9 flex flex-wrap justify-center gap-x-8 gap-y-3">{[["Write", "mailto:hello@fulltable.example"], ["Call", "tel:+3530000000"], ["Give", "#give"]].map(([label, href]) => <li key={label}><a href={href} className={`flex items-center gap-3 rounded-full text-lg font-bold ${focus}`}>{label}<span aria-hidden="true" className="grid size-12 place-items-center rounded-full border border-border"><ArrowUpRight size={19} /></span></a></li>)}</ul><p className="mt-12 text-secondary">A sample charity. The names, amounts and photos are examples, and no money is taken.</p></div></footer>
    </Site>
  );
}
