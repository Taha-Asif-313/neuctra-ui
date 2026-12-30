"use client";

import { useState } from "react";
import { Host_Grotesk } from "next/font/google";
import { AnimatePresence, motion } from "framer-motion";
import { Slider, Switch } from "@neuctra/ui";
import { ArrowRight, Check, Plus } from "lucide-react";
import { Ask, EASE, euro, Faq, focus, Go, Menu, Num, Photo, Picks, press, Reveal, Site, SPRING, Swap, wrap } from "./siteKit";

const font = Host_Grotesk({ subsets: ["latin"], display: "swap", preload: false });
const LINKS = [["Classes", "#classes"], ["Load the bar", "#bar"], ["Prices", "#prices"], ["Coaches", "#coaches"], ["Questions", "#questions"]];
const h2 = "text-balance text-5xl font-extrabold leading-[0.95] tracking-[-0.055em] sm:text-7xl";

const KINDS = { Lift: ["gym-lift", "A man bending down to lift a barbell in front of a wooden wall", "Squat, press, pull"], Row: ["gym-row", "A man pulling the handle of a rowing machine", "Legs, back and lungs"], Box: ["gym-box", "A boxer punching the air next to a red speed ball", "Gloves are here for you"], Hang: ["gym-pull", "A man hanging from a red pull-up bar", "Rings, ropes and bars"] };
// Each class: time, kind, name, coach, minutes, free spots.
const WEEK = {
  Mon: [["06:30", "Lift", "Squat basics", "Marlon", 60, 4], ["12:15", "Row", "Lunch row", "Piet", 40, 9], ["18:00", "Box", "Boxing for beginners", "Ruben", 60, 2], ["19:15", "Hang", "First pull-up", "Marlon", 45, 6]],
  Tue: [["07:00", "Row", "Long and slow", "Piet", 50, 11], ["17:30", "Lift", "Deadlift", "Marlon", 60, 0], ["19:00", "Box", "Bags and pads", "Ruben", 60, 5]],
  Wed: [["06:30", "Hang", "Rings", "Marlon", 45, 7], ["12:15", "Box", "Lunch boxing", "Ruben", 45, 3], ["18:00", "Lift", "Bench press", "Marlon", 60, 5], ["19:15", "Row", "Sprints", "Piet", 40, 8]],
  Thu: [["07:00", "Lift", "Squat, heavier", "Marlon", 60, 2], ["17:30", "Row", "Row and carry", "Piet", 50, 10], ["19:00", "Box", "Sparring, light", "Ruben", 75, 4]],
  Fri: [["06:30", "Box", "Early bags", "Ruben", 45, 8], ["12:15", "Lift", "Lunch lift", "Marlon", 45, 1], ["17:00", "Hang", "Ropes and rings", "Piet", 45, 6]],
  Sat: [["09:00", "Lift", "Open platform", "Marlon", 120, 12], ["10:00", "Box", "Fathers and sons", "Ruben", 60, 3], ["11:30", "Row", "Team relay", "Piet", 60, 14]],
};
const LONG = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday" };
const PLATES = [[25, "bg-[#c3121f] text-white"], [20, "bg-[#1246b8] text-white"], [15, "bg-[#ffd21f] text-[#141210]"], [10, "bg-[#0c7a3d] text-white"], [5, "bg-white text-[#141210]"], [2.5, "bg-[#8d8a86] text-[#141210]"], [1.25, "bg-[#d4d1cc] text-[#141210]"]];
const COACHES = [["Marlon", "gym-coach-1", "A coach in a black tank top holding a weight plate", "Lift and hang", "Will take weight off your bar and tell you why. Twelve years on the platform."], ["Ruben", "gym-coach-2", "A man in boxing gloves standing in his guard", "Box", "Starts everybody with footwork. You hit something in week two."], ["Piet", "gym-rest", "A man sitting on a bench next to a barbell in a dark gym", "Row", "Rowed for a club for ten years. Talks quietly, counts loudly."]];
const MONTH = [["Week 1", "Show me what you can do", "A coach watches you move for half an hour. No test, no numbers on a wall."], ["Week 2", "Learn four lifts", "Squat, press, pull, carry. With an empty bar until they look right."], ["Week 3", "Add the first plates", "Small ones. You write down what you lifted and it goes up from there."], ["Week 4", "Decide", "Stay, or go home with a plan you can use in any other gym."]];
const FAQ = [["I have never been to a gym. Is this for me?", "Most of our members started that way. The first four weeks are built for it, and nobody films you."], ["What do I bring?", "Flat shoes, a towel, water. Gloves, belts and chalk are here."], ["Can I pause?", "Yes, for up to three months a year. Write us one line and it stops the same day."], ["How full does it get?", "Forty people at most. The door counts, and the app tells you before you leave the house."], ["Is there a contract?", "By the month you can leave with thirty days of notice. By the year you pay two months less."]];

/** Four ways to train side by side. The one you point at opens up. */
function Hero() {
  const [open, setOpen] = useState("Lift");
  return (
    <section className={`${wrap} pb-16 pt-4 lg:pb-24`}><div className="flex h-[calc(100svh-7rem)] max-h-[46rem] min-h-[34rem] flex-col gap-5">
      <h1 className="shrink-0 text-balance text-[clamp(3rem,6.7vw,5.65rem)] font-extrabold leading-[0.9] tracking-[-0.055em] lg:whitespace-nowrap">Strength gym, open from six</h1>
      <ul className="flex min-h-0 flex-1 flex-col gap-2 lg:flex-row lg:gap-3">{Object.entries(KINDS).map(([kind, [photo, alt, text]], index) => {
        const on = open === kind;
        return <li key={kind} style={{ flexGrow: on ? 5 : 1 }} className="relative min-h-0 min-w-0 basis-0 transition-[flex-grow] duration-700 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none"><button type="button" aria-expanded={on} onClick={() => setOpen(kind)} onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(kind)} className={`absolute inset-0 cursor-pointer overflow-hidden rounded-[1.75rem] bg-[#141210] text-left lg:rounded-[2.5rem] ${focus}`}><img src={`/gallery/photos/${photo}.webp`} alt={alt} fetchPriority={index ? undefined : "high"} className="absolute left-1/2 top-1/2 size-full -translate-x-1/2 -translate-y-1/2 object-cover lg:min-w-[34rem]" />
          <span className="absolute bottom-2 left-2 flex items-center gap-3 whitespace-nowrap rounded-full bg-white py-2 pl-5 pr-5 text-[#141210] lg:bottom-4 lg:left-4"><b className="text-lg font-extrabold tracking-[-0.03em] lg:text-3xl">{kind}</b><span className={`overflow-hidden font-medium transition-[max-width,opacity] duration-500 ${on ? "max-w-60 opacity-100" : "-ml-3 max-w-0 opacity-0"}`}>{text}</span></span></button></li>;
      })}</ul>
      <div className="flex shrink-0 flex-wrap items-center gap-2"><Go>Train free for a day <ArrowRight size={18} aria-hidden="true" /></Go><Go href="#classes" tone="plain">See the classes</Go></div></div></section>
  );
}

function Classes({ booked, setBooked }) {
  const [day, setDay] = useState("Mon");
  const [kind, setKind] = useState("All");
  const shown = WEEK[day].filter((item) => kind === "All" || item[1] === kind);
  const toggle = (id) => setBooked(booked.includes(id) ? booked.filter((item) => item !== id) : [...booked, id]);
  return (
    <section id="classes" className="px-4 sm:px-6"><div className="mx-auto max-w-[77rem] rounded-[2.5rem] bg-card p-5 sm:p-10 lg:p-12"><div className="flex flex-wrap items-end justify-between gap-6"><h2 className={h2}>Pick a class</h2><Picks label="Kind of class" value={kind} onChange={setKind} options={["All", ...Object.keys(KINDS)]} off="bg-background text-foreground" on="bg-foreground text-background" /></div>
      <div role="group" aria-label="Day" className="mt-8 grid grid-cols-6 gap-1 rounded-[1.5rem] bg-background p-1.5">{Object.keys(WEEK).map((name) => <button key={name} type="button" aria-pressed={day === name} aria-label={LONG[name]} onClick={() => setDay(name)} className={`relative isolate min-h-12 cursor-pointer rounded-[1.1rem] font-bold transition-colors duration-300 sm:text-lg ${focus} ${day === name ? "text-primary-foreground" : ""}`}>{day === name && <motion.span layoutId="day" transition={SPRING} aria-hidden="true" className="absolute inset-0 -z-10 rounded-[1.1rem] bg-primary" />}<span className="lg:hidden">{name}</span><span className="max-lg:hidden">{LONG[name]}</span></button>)}</div>
      <ul className="mt-3 min-h-[27rem] space-y-2 sm:min-h-[25rem]"><AnimatePresence mode="popLayout" initial={false}>{shown.map(([time, type, name, coach, minutes, free], index) => {
        const id = `${day} ${time}`;
        const on = booked.includes(id);
        const left = free - (on ? 1 : 0);
        return <motion.li key={id} layout initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }} transition={{ duration: 0.45, delay: index * 0.05, ease: EASE }} className={`flex items-center gap-4 rounded-[1.5rem] p-3 transition-colors duration-300 sm:gap-6 ${on ? "bg-foreground text-background" : "bg-background"}`}><img src={`/gallery/photos/${KINDS[type][0]}.webp`} alt="" loading="lazy" className="size-16 shrink-0 rounded-2xl object-cover max-sm:hidden" /><b className="w-14 text-xl font-extrabold tabular-nums tracking-[-0.03em] sm:w-24 sm:text-3xl">{time}</b><span className="min-w-0 flex-1"><b className="block text-lg font-bold leading-6 tracking-[-0.02em] sm:text-2xl sm:leading-8">{name}</b><span className={on ? "" : "text-secondary"}>{coach}, {minutes} min</span></span><span className={`text-right font-medium max-md:hidden ${on ? "" : "text-secondary"}`}>{left ? `${left} ${left > 1 ? "spots" : "spot"} left` : on ? "You got the last one" : "Full"}</span>
          <button type="button" disabled={!free} aria-pressed={on} aria-label={`${on ? "Cancel" : "Book"} ${name}, ${LONG[day]} ${time}`} onClick={() => toggle(id)} className={`grid size-13 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground disabled:cursor-not-allowed disabled:bg-muted disabled:text-secondary ${press} ${focus}`}><motion.span animate={{ rotate: on ? 0 : 180 }} transition={SPRING}>{on ? <Check size={22} aria-hidden="true" /> : <Plus size={22} aria-hidden="true" />}</motion.span></button></motion.li>;
      })}</AnimatePresence>{!shown.length && <li className="grid min-h-60 place-items-center text-center text-xl font-semibold">No {kind.toLowerCase()} class on {LONG[day]}. Try the next day.</li>}</ul>
      <p aria-live="polite" className="mt-4 text-lg font-medium">{booked.length ? <>You booked {booked.length} {booked.length > 1 ? "classes" : "class"}. <a href="#contact" className={`rounded font-bold underline underline-offset-4 ${focus}`}>Tell us who you are</a></> : "Press the plus to keep a spot."}</p></div></section>
  );
}

/** The plates for one side of a 20 kg bar, biggest first. */
function Bar() {
  const [weight, setWeight] = useState(80);
  const side = PLATES.reduce(({ rest, list }, [kilo, look]) => { const many = Math.floor(rest / kilo); return { rest: rest - many * kilo, list: [...list, ...Array.from({ length: many }, (_, index) => [kilo, look, index])] }; }, { rest: (weight - 20) / 2, list: [] }).list;
  return (
    <section id="bar" className={`${wrap} py-16 lg:py-24`}><div className="grid gap-3 lg:grid-cols-[1.1fr_1fr]"><Photo name="gym-bar" alt="A man holding a heavy barbell after a deadlift" className="h-80 rounded-[2.5rem] lg:h-auto lg:min-h-[42rem]" /><div className="flex flex-col justify-between gap-10 rounded-[2.5rem] bg-[#141210] p-6 text-white sm:p-12"><h2 className={h2}>Load the bar</h2><p className="text-[clamp(6rem,12vw,11rem)] font-extrabold leading-[0.75] tracking-[-0.07em]"><Num value={weight} /><span className="ml-3 text-3xl tracking-[-0.03em]">kg</span></p>
      <div><p className="text-lg font-medium">{side.length ? "On each side of the 20 kilo bar" : "Just the bar. Everybody starts here."}</p><ul className="mt-4 flex min-h-14 flex-wrap gap-2"><AnimatePresence mode="popLayout" initial={false}>{side.map(([kilo, look, index]) => <motion.li key={`${kilo}-${index}`} layout initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60 }} transition={SPRING} className={`grid h-14 min-w-14 place-items-center rounded-full px-3 text-lg font-extrabold tabular-nums ${look}`}>{kilo}</motion.li>)}</AnimatePresence></ul></div>
      <div className="[--color-foreground:#fff] [--color-muted-foreground:#fff] [--color-secondary:#fff] [--foreground:#fff] [--muted:#4a4642] [--muted-foreground:#fff] [--primary:#ff6a26]"><Slider label="How much do you want to lift?" min={20} max={220} step={2.5} value={weight} onChange={setWeight} size="lg" formatValue={(value) => `${value} kg`} /></div></div></div></section>
  );
}

function Prices() {
  const [visits, setVisits] = useState(2);
  const [year, setYear] = useState(false);
  const plan = visits === 1 ? ["Once", 39, "One visit a week, any class"] : visits < 4 ? ["Regular", 59, "Three visits a week, any class"] : ["Always", 79, "Every day, every class, bring a friend on Saturdays"];
  const price = year ? Math.round(plan[1] * 10 / 12) : plan[1];
  return (
    <section id="prices" className="px-4 sm:px-6"><div className="mx-auto max-w-[77rem] rounded-[2.5rem] bg-primary p-6 text-primary-foreground sm:p-12"><div className="flex flex-wrap items-end justify-between gap-6"><h2 className={h2}>How often will you come?</h2><Switch label="Pay by the year" checked={year} onCheckedChange={setYear} textClassName="mr-3 text-lg font-bold text-primary-foreground" switchClassName={year ? "bg-primary-foreground!" : "bg-primary-foreground/40!"} thumbClassName="bg-primary!" /></div>
      <Picks className="mt-9" label="Days a week" value={visits} onChange={setVisits} options={[1, 2, 3, 4, 5, 6]} chip="h-16 flex-1 rounded-[1.25rem] text-2xl font-extrabold sm:h-24 sm:rounded-[2rem] sm:text-4xl" on="bg-primary-foreground text-primary" off="bg-primary-foreground/12 text-primary-foreground" /><p className="mt-3 font-semibold">days a week</p>
      <div className="mt-12 grid items-end gap-8 lg:grid-cols-[auto_1fr_auto] lg:gap-14"><p className="text-[clamp(7rem,17vw,15rem)] font-extrabold leading-[0.75] tracking-[-0.08em]"><Num value={price} format={euro} /></p><div aria-live="polite"><motion.div key={plan[0]} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}><p className="text-4xl font-extrabold tracking-[-0.045em]">{plan[0]}</p><p className="mt-2 max-w-xs text-lg font-medium leading-6">{plan[2]}</p></motion.div><p className="mt-3 text-lg font-medium">A month. That is {(price / (visits * 4.33)).toLocaleString("en-IE", { style: "currency", currency: "EUR" })} a visit.</p></div><Go tone="dark" className="bg-primary-foreground! text-primary!">Start with {plan[0].toLowerCase()}</Go></div></div></section>
  );
}

function Month() {
  const [at, setAt] = useState(0);
  return (
    <section className={`${wrap} py-16 lg:py-24`}><div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16"><div><h2 className={h2}>Your first month</h2><ol className="mt-9 space-y-2">{MONTH.map(([week, title, text], index) => {
      const on = at === index;
      return <li key={week}><button type="button" aria-expanded={on} onClick={() => setAt(index)} className={`relative isolate w-full cursor-pointer rounded-[1.75rem] p-5 text-left sm:p-7 ${focus}`}>{on && <motion.span layoutId="week" transition={SPRING} aria-hidden="true" className="absolute inset-0 -z-10 rounded-[1.75rem] bg-card" />}<span className="flex items-baseline gap-5"><span className="w-16 shrink-0 font-semibold text-secondary">{week}</span><b className="text-2xl font-extrabold tracking-[-0.035em] sm:text-3xl">{title}</b></span><span className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}><span aria-hidden={!on} className="overflow-hidden text-lg leading-7 text-secondary sm:pl-21"><span className="block pt-2">{text}</span></span></span></button></li>;
    })}</ol></div><Swap name={["gym-bag", "gym-press", "gym-plates", "gym-punch"][at]} alt={["A young boxer in front of a heavy bag", "A man resting a barbell on his shoulders", "Black weight plates on a rubber floor", "A boxer reaching his fist towards the camera"][at]} className="h-96 rounded-[2.5rem] lg:h-full lg:min-h-[36rem]" /></div></section>
  );
}

export default function Gym() {
  const [booked, setBooked] = useState([]);
  return (
    <Site font={font} offset="1.5rem" light={["#ca4810", "#ffffff", "#ffffff", "#141210", "#5c5752", "#e6e3df", "#f3f1ef", "#d6d2cd"]} dark={["#ca4810", "#ffffff", "#0e0d0c", "#f6f4f2", "#bab4ae", "#2c2926", "#1b1917", "#46413c", "#ff6a26"]}>
      <header className="fixed inset-x-3 bottom-3 z-40 mx-auto flex h-16 max-w-3xl items-center justify-between rounded-full bg-[#141210] pl-6 pr-2 text-white ring-2 ring-white/25 sm:bottom-5"><a href="#top" className="rounded-xl text-2xl font-extrabold tracking-[-0.05em] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white">Liftyard</a><nav aria-label="Main" className="hidden md:flex">{LINKS.map(([label, href]) => <a key={href} href={href} className="flex min-h-11 items-center rounded-full px-3.5 text-sm font-semibold transition-colors duration-300 hover:bg-white hover:text-[#141210] focus-visible:outline-3 focus-visible:outline-white">{label}</a>)}</nav><div className="flex items-center gap-1"><Menu side="bottom" links={LINKS} action="Try a day free" className="text-white! hover:bg-white/15! md:hidden" /><Go className="min-h-12 px-5 text-sm">{booked.length ? `${booked.length} booked` : "Try it free"}</Go></div></header>
      <main>
        <Hero />
        <Classes booked={booked} setBooked={setBooked} />
        <Bar />
        <Prices />
        <Month />
        <section id="coaches" className={`${wrap} pb-16 lg:pb-24`}><Reveal><h2 className={h2}>Three coaches, no mirrors</h2></Reveal><ul className="mt-10 grid gap-3 md:grid-cols-3">{COACHES.map(([name, photo, alt, does, text], order) => <Reveal as="li" key={name} order={order} className="group overflow-hidden rounded-[2.5rem] bg-card"><div className="h-96 overflow-hidden lg:h-[28rem]"><img src={`/gallery/photos/${photo}.webp`} alt={alt} loading="lazy" className={`size-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105 motion-reduce:transform-none ${name === "Piet" ? "object-[74%_50%]" : "object-top"}`} /></div><div className="p-6 sm:p-7"><div className="flex items-baseline justify-between gap-3"><h3 className="text-3xl font-extrabold tracking-[-0.045em]">{name}</h3><span className="font-semibold">{does}</span></div><p className="mt-3 text-lg leading-7 text-secondary">{text}</p></div></Reveal>)}</ul></section>
        <section id="questions" className={`${wrap} grid gap-10 pb-16 lg:grid-cols-[1fr_1.5fr] lg:pb-24`}><Reveal><h2 className={`${h2} lg:sticky lg:top-28`}>Ask before you sweat</h2></Reveal><Faq items={FAQ} /></section>
        <section id="contact" className="px-4 pb-4 sm:px-6"><div className="mx-auto grid max-w-[77rem] gap-3 lg:grid-cols-[1.2fr_1fr]"><div className="rounded-[2.5rem] bg-card p-6 sm:p-12"><h2 className={h2}>Come for a day</h2><p className="mb-8 mt-4 text-lg leading-7 text-secondary">{booked.length ? `We keep your ${booked.length > 1 ? `${booked.length} classes` : "class"}: ${booked.join(", ")}.` : "Free, with a coach next to you. Bring flat shoes."}</p><Ask button="Send it" done={booked.length ? "Your spots are kept. Come ten minutes early the first time." : "We call you to find a good hour. Come ten minutes early."} text="Anything that hurts, or a goal?" /></div><div className="relative min-h-80 overflow-hidden rounded-[2.5rem]"><Photo name="gym-stack" alt="A row of coloured weight plates in a dark rack" className="absolute inset-0" /></div></div></section>
      </main>
      <footer className="mt-12 rounded-t-[2.5rem] bg-primary pb-28 pt-12 text-primary-foreground lg:mt-20 lg:pt-20"><div className={`${wrap} grid gap-12 lg:grid-cols-[1.5fr_1fr]`}><nav aria-label="Footer"><ul>{LINKS.map(([label, href]) => <li key={href} className="border-b-2 border-primary-foreground/25"><a href={href} className={`group flex items-center justify-between py-3 text-4xl font-extrabold tracking-[-0.05em] sm:text-6xl ${focus}`}><span className="transition-transform duration-500 ease-out group-hover:translate-x-4 motion-reduce:transform-none">{label}</span><ArrowRight size={34} aria-hidden="true" className="-translate-x-4 opacity-0 transition duration-500 group-hover:translate-x-0 group-hover:opacity-100" /></a></li>)}</ul></nav><div className="flex flex-col justify-between gap-10"><dl className="text-lg font-semibold">{[["Monday to Friday", "6 to 23"], ["Saturday", "8 to 20"], ["Sunday", "9 to 18"]].map(([day, time]) => <div key={day} className="flex justify-between border-b-2 border-primary-foreground/25 py-3"><dt>{day}</dt><dd>{time}</dd></div>)}</dl><address className="text-lg font-medium not-italic leading-7">Hall 4, Dock Street, Rotterdam<br /><a href="mailto:hello@liftyard.example" className="font-bold underline underline-offset-4">hello@liftyard.example</a><br />A sample site with sample prices.</address></div></div></footer>
    </Site>
  );
}
