"use client";

import { useState } from "react";
import { Instrument_Sans } from "next/font/google";
import { AnimatePresence, motion } from "framer-motion";
import { Drawer, Slider } from "@neuctra/ui";
import { ArrowRight, Check, X } from "lucide-react";
import { Ask, EASE, euro, Faq, focus, Go, Num, Photo, Picks, press, Reveal, Site, SPRING, Swap, useMenu, wrap } from "./siteKit";

const font = Instrument_Sans({ subsets: ["latin"], display: "swap", preload: false });
const LINKS = [["Cuts", "#cuts"], ["Book", "#book"], ["The shave", "#shave"], ["Next visit", "#next"], ["Questions", "#questions"]];
// The same links with the photo each one shows in the menu.
const MENU = LINKS.map((link, index) => [...link, ["barber-scissors", "barber-shop", "barber-razor", "barber-comb", "barber-tools"][index]]);
const h2 = "text-balance text-5xl font-semibold leading-[0.98] tracking-[-0.05em] sm:text-7xl";

// Each cut: price, minutes, weeks it lasts, photo, alt text, what to say, place in the grid.
const CUTS = {
  "Skin fade": [32, 45, 3, "barber-fade", "Clippers shaping a sharp fade above the ear", "Down to the skin at the sides, as long as you like on top.", "lg:col-span-2 lg:row-span-2"],
  "Scissor cut": [36, 50, 6, "barber-scissors", "A barber with a cap cutting dark hair with scissors", "No clippers at all. Grows out softly.", "lg:col-span-2"],
  "Beard trim": [22, 25, 3, "barber-beard", "A barber trimming the beard of a grey-haired man", "Shape, length and a clean line on the neck.", ""],
  "Line up": [18, 20, 2, "barber-line", "A man with short hair getting a crisp edge at the temple", "Only the edges. In and out in twenty minutes.", ""],
  "Afro shape": [34, 45, 4, "barber-afro", "A man with an afro having his neckline trimmed", "Rounded or square, picked out and evened by eye.", "lg:col-span-2"],
  "Long hair": [42, 60, 10, "barber-long", "A man with long dark hair in a white shirt", "Two centimetres off, not five. We ask before each one.", ""],
  "Comb over": [32, 40, 4, "barber-comb", "Tattooed hands combing short hair to the side", "A side part that still works on day nine.", ""],
};
const BARBERS = [["Dex", "barber-one", "A barber in a white shirt cutting the back of a head", "Fades and line ups"], ["Aurel", "barber-two", "A barber holding scissors and clippers in front of his face", "Scissors and long hair"], ["Noah", "barber-three", "A barber in a red apron working in a dark shop", "Beards and wet shaves"]];
const DAYS = ["Tue", "Wed", "Thu", "Fri", "Sat"];
const TIMES = ["09:00", "10:00", "11:15", "12:30", "14:00", "15:15", "16:30", "18:00"];
// Sample diary: each barber has other hours taken on each day.
const taken = (barber, day, index) => (index * 5 + DAYS.indexOf(day) * 3 + BARBERS.findIndex(([name]) => name === barber) * 2) % 7 < 3;
const SHAVE = [["Hot towel", "Three minutes. The hair gets soft and so do you.", "barber-tools", "Scissors and combs standing in a wooden rack"], ["Oil and foam", "Worked in with a brush, in circles, against the hair.", "barber-bench", "Brushes, combs and clippers on a wooden bench"], ["The razor", "One new blade for every man. First with the hair, then across.", "barber-razor", "A razor moving along the edge of a beard"], ["Cold towel", "Closes the skin. Then balm, and ten minutes in the chair if you like.", "barber-beard", "A barber looking closely at the beard of his customer"]];
const LISTED = [["Skin fade", 32], ["Scissor cut", 36], ["Comb over", 32], ["Afro shape", 34], ["Long hair", 42], ["Beard trim", 22], ["Line up", 18], ["Wet shave", 38], ["Boys under 12", 20], ["Cut and beard", 50]];
const FAQ = [["Can I just walk in?", "Yes, if a chair is free. The times at the top of the page tell you."], ["What if I am late?", "Ten minutes is fine. After that we may have to do a shorter cut or find you a new time."], ["I do not know what I want.", "Good. Sit down, show us a photo or your worst haircut, and we start from there."], ["Do you cut boys?", "From about four years old. Saturday mornings are the calmest."], ["What if I do not like it?", "Come back within a week and we fix it for nothing."]];
const minutes = (cut) => CUTS[cut][1];

function Hero({ visit, change }) {
  const free = TIMES.filter((_, index) => !taken(visit.barber, visit.day, index)).slice(0, 4);
  return (
    <section className="px-4 sm:px-6"><div className="mx-auto grid h-[calc(100svh-6rem)] max-h-[48rem] min-h-[35rem] max-w-[77rem] grid-cols-2 grid-rows-[1fr_auto] gap-3 lg:grid-cols-[1.5fr_1fr_1fr] lg:grid-rows-[1fr_auto]">
      <div className="relative col-span-2 min-h-0 overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] lg:row-span-1"><motion.img initial={{ scale: 1.1 }} animate={{ scale: 1 }} transition={{ duration: 1.5, ease: EASE }} src="/gallery/photos/barber-shave.webp" alt="A barber shaving a man who leans back in the chair" width={1600} height={1068} fetchPriority="high" className="size-full object-cover" /></div>
      <div className="relative overflow-hidden rounded-[2.5rem] max-lg:hidden"><Swap name={CUTS[visit.cut][3]} alt={CUTS[visit.cut][4]} eager className="absolute! inset-0" /><p className="absolute bottom-4 left-4 rounded-full bg-background px-5 py-2.5 font-semibold">{visit.cut}, {euro(CUTS[visit.cut][0])}</p></div>
      <div className="col-span-2 grid gap-5 rounded-[2rem] bg-primary p-6 text-primary-foreground sm:rounded-[2.5rem] sm:p-8 lg:col-span-3 lg:grid-cols-[1.35fr_1fr] lg:items-end"><h1 className="text-balance text-[clamp(2.7rem,6.6vw,5.9rem)] font-semibold leading-[0.92] tracking-[-0.045em]">Haircuts and shaves in Leeds</h1>
        <div><p className="font-semibold">Free on {visit.day} with {visit.barber}</p><div className="mt-3 grid grid-cols-4 gap-2">{free.map((time) => <a key={time} href="#book" onClick={() => change({ time })} className={`grid min-h-13 place-items-center rounded-2xl text-lg font-semibold tabular-nums ${press} ${focus} ${visit.time === time ? "bg-primary-foreground text-primary" : "bg-primary-foreground/15 hover:bg-primary-foreground/25"}`}>{time}</a>)}</div></div></div>
    </div></section>
  );
}

function Cuts({ visit, change }) {
  return (
    <section id="cuts" className={`${wrap} py-16 lg:py-24`}><Reveal className="flex flex-wrap items-end justify-between gap-6"><h2 className={h2}>Point at one</h2><p className="max-w-xs text-lg leading-7 text-secondary">Press the cut that looks most like you. It goes straight into your booking.</p></Reveal>
      <ul className="mt-10 grid grid-cols-2 gap-3 lg:auto-rows-[18rem] lg:grid-cols-6">{Object.entries(CUTS).map(([name, [price, time, , photo, alt, text, place]], order) => {
        const on = visit.cut === name;
        return <Reveal as="li" key={name} order={order % 3} className={`${place || "lg:col-span-1"} ${order === 0 || order === 1 || order === 4 ? "max-lg:col-span-2" : ""}`}><button type="button" aria-pressed={on} onClick={() => change({ cut: name })} className={`group relative block h-72 w-full cursor-pointer overflow-hidden rounded-[2rem] text-left lg:h-full ${focus}`}><img src={`/gallery/photos/${photo}.webp`} alt={alt} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.06] motion-reduce:transform-none" />
          <motion.span aria-hidden="true" initial={false} animate={{ scale: on ? 1 : 0, rotate: on ? 0 : -90 }} transition={SPRING} className="absolute right-3 top-3 grid size-12 place-items-center rounded-full bg-primary text-primary-foreground"><Check size={22} /></motion.span>
          <span className={`absolute inset-x-2 bottom-2 rounded-[1.5rem] px-4 py-3 transition-colors duration-500 ${on ? "bg-primary text-primary-foreground" : "bg-background"}`}><span className="flex flex-wrap items-baseline justify-between gap-x-3"><b className="text-lg font-semibold tracking-[-0.03em] sm:text-xl">{name}</b><span className="font-semibold">{euro(price)}</span></span><span className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 ease-out group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr] motion-reduce:transition-none max-lg:hidden"><span className="overflow-hidden leading-5">{text} {time} min.</span></span></span></button></Reveal>;
      })}</ul></section>
  );
}

/** Barber, day, time. The note on the right writes itself. */
function Book({ visit, change }) {
  const step = "text-xl font-semibold tracking-[-0.02em]";
  return (
    <section id="book" className="px-4 sm:px-6"><div className="mx-auto grid max-w-[77rem] gap-3 rounded-[2.5rem] bg-[#1c1511] p-3 text-white lg:grid-cols-[1.5fr_1fr]"><div className="px-3 py-7 sm:p-9"><h2 className={h2}>Book a chair</h2>
      <h3 className={`mt-10 ${step}`}>Who cuts?</h3><ul className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">{BARBERS.map(([name, photo, alt, good]) => { const on = visit.barber === name; return <li key={name}><button type="button" aria-pressed={on} onClick={() => change({ barber: name })} className={`w-full cursor-pointer overflow-hidden rounded-[1.5rem] text-left transition-colors duration-300 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white ${on ? "bg-[#f0b57c] text-[#2a1402]" : "bg-[#35291f] hover:bg-[#46372b]"}`}><img src={`/gallery/photos/${photo}.webp`} alt={alt} loading="lazy" className="h-28 w-full rounded-[1.5rem] object-cover object-[45%_20%] sm:h-48" /><span className="block p-3 sm:p-4"><b className="block text-xl font-semibold tracking-[-0.03em] sm:text-2xl">{name}</b><span className="text-sm leading-5 max-sm:hidden">{good}</span></span></button></li>; })}</ul>
      <h3 className={`mt-8 ${step}`}>Which day?</h3><Picks className="mt-3" label="Day" value={visit.day} onChange={(day) => change({ day })} options={DAYS} chip="min-h-12 flex-1 rounded-2xl font-semibold" on="bg-[#f0b57c] text-[#2a1402]" off="bg-[#35291f] text-white" />
      <h3 className={`mt-8 ${step}`}>What time?</h3><div role="group" aria-label="Time" className="mt-3 grid grid-cols-4 gap-2">{TIMES.map((time, index) => { const gone = taken(visit.barber, visit.day, index); const on = visit.time === time; return <button key={time} type="button" disabled={gone} aria-pressed={on} onClick={() => change({ time })} className={`min-h-12 cursor-pointer rounded-2xl font-semibold tabular-nums transition-colors duration-300 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:bg-transparent disabled:text-white/60 disabled:line-through ${on ? "bg-[#f0b57c] text-[#2a1402]" : "bg-[#35291f] hover:bg-[#46372b]"}`}>{time}</button>; })}</div></div>
      <div className="flex flex-col rounded-[2rem] bg-white p-3 text-[#1c1511]"><Swap name={CUTS[visit.cut][3]} alt={CUTS[visit.cut][4]} className="h-60 rounded-[1.5rem] lg:h-auto lg:min-h-60 lg:flex-1" /><div aria-live="polite" className="p-4 sm:p-6"><p className="text-4xl font-semibold tracking-[-0.045em]">{visit.cut}</p><p className="mt-2 text-lg leading-7">{visit.time ? `${visit.day} at ${visit.time} with ${visit.barber}, ${minutes(visit.cut)} minutes.` : `With ${visit.barber} on ${visit.day}. Now pick a time.`}</p><div className="mt-6 flex flex-wrap items-center justify-between gap-4"><span className="text-5xl font-semibold tracking-[-0.05em]"><Num value={CUTS[visit.cut][0]} format={euro} /></span><a href={visit.time ? "#contact" : "#book"} aria-disabled={!visit.time} className={`flex min-h-13 items-center gap-2 rounded-full px-6 font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#1c1511] ${press} ${visit.time ? "bg-[#8a4f1d] text-white" : "bg-[#e9e1da]"}`}>{visit.time ? "Keep this time" : "No time yet"}<ArrowRight size={18} aria-hidden="true" /></a></div></div></div></div></section>
  );
}

function Shave() {
  const [at, setAt] = useState(2);
  const [, , photo, alt] = SHAVE[at];
  return (
    <section id="shave" className={`${wrap} grid gap-10 py-16 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:py-24`}><Swap name={photo} alt={alt} className="h-80 rounded-[2.5rem] sm:h-[30rem] lg:h-full lg:min-h-[38rem]" /><div><h2 className={h2}>Forty minutes for one shave</h2><ol className="mt-9">{SHAVE.map(([name, text], index) => { const on = at === index; return <li key={name} className="border-b border-border"><button type="button" aria-expanded={on} onClick={() => setAt(index)} onPointerEnter={(event) => event.pointerType === "mouse" && setAt(index)} className={`w-full cursor-pointer rounded-2xl py-5 text-left ${focus}`}><span className={`block text-3xl font-semibold tracking-[-0.045em] transition-[translate,color] duration-500 sm:text-5xl ${on ? "translate-x-3 text-primary" : ""}`}>{name}</span><span className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}><span aria-hidden={!on} className="overflow-hidden pl-3 text-lg leading-7 text-secondary"><span className="block pt-2">{text}</span></span></span></button></li>; })}</ol><p className="mt-6 text-lg"><b className="font-semibold">{euro(38)}</b>, Thursday to Saturday, with Noah.</p></div></section>
  );
}

/** How a cut grows out: hair gains about three millimetres a week. */
function Next({ visit }) {
  const [week, setWeek] = useState(2);
  const lasts = CUTS[visit.cut][2];
  const [says, text] = week < lasts * 0.6 ? ["Still fresh", "Leave it alone. It looks the way we cut it."] : week < lasts ? ["It is getting soft", "Nobody else sees it yet. You do."] : week < lasts * 1.6 ? ["Time to come in", "The edges are gone. A good week to book."] : ["We need to talk", "No judgement. Bring a hat and some patience."];
  return (
    <section id="next" className="px-4 sm:px-6"><div className="mx-auto grid max-w-[77rem] gap-10 rounded-[2.5rem] bg-card p-6 sm:p-12 lg:grid-cols-2 lg:gap-16"><div className="flex flex-col justify-between gap-10"><h2 className={h2}>When do you need the next one?</h2><Slider label={`Weeks since your ${visit.cut.toLowerCase()}`} min={0} max={14} step={1} value={week} onChange={setWeek} showValue size="lg" formatValue={(value) => `${value}`} /></div>
      <div className="flex flex-col justify-between gap-8"><p className="text-[clamp(6rem,13vw,12rem)] font-semibold leading-[0.75] tracking-[-0.07em]"><Num value={week * 3} /><span className="ml-3 text-3xl tracking-[-0.03em]">mm longer</span></p><div aria-live="polite" className="min-h-24"><AnimatePresence mode="wait" initial={false}><motion.div key={says} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25, ease: EASE }}><p className="text-3xl font-semibold tracking-[-0.04em]">{says}</p><p className="mt-1 text-lg text-secondary">{text}</p></motion.div></AnimatePresence></div></div></div></section>
  );
}

/** A sign that hangs from the top edge. The menu behind it fills the screen, with a photo for each line. */
function Header() {
  const { open, setOpen, go } = useMenu();
  const [over, setOver] = useState(0);
  const light = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white";
  return (
    <><header className="pointer-events-none sticky top-0 z-40 flex h-20 justify-center"><div className="pointer-events-auto flex h-17 items-center gap-5 rounded-b-[2rem] bg-[#1c1511] dark:bg-[#46372b] pl-7 pr-3 text-white sm:gap-10 sm:pl-10"><a href="#top" className={`rounded-xl text-2xl font-bold tracking-[-0.05em] sm:text-3xl ${light}`}>Combworth</a><button type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)} className={`group flex min-h-11 cursor-pointer items-center gap-3 rounded-full bg-white px-5 font-semibold text-[#1c1511] ${press} ${light}`}>Menu<span aria-hidden="true" className="grid gap-1"><span className="h-0.5 w-5 rounded-full bg-current transition-transform duration-300 group-hover:translate-x-1" /><span className="h-0.5 w-5 rounded-full bg-current transition-transform duration-300 group-hover:-translate-x-1" /></span></button></div></header>
      <Drawer isOpen={open} onClose={() => setOpen(false)} position="top" size="100dvh" ariaLabel="Menu" panelClassName="bg-[#1c1511] text-white"><div className="mx-auto grid h-full w-full max-w-7xl gap-10 p-4 sm:p-6 lg:grid-cols-[1.4fr_1fr]"><div className="flex min-h-0 flex-col justify-between gap-6"><button type="button" onClick={() => setOpen(false)} className={`flex min-h-11 cursor-pointer items-center gap-2 self-start rounded-full bg-white px-5 font-semibold text-[#1c1511] ${press} ${light}`}><X size={18} aria-hidden="true" />Close</button>
        <nav aria-label="Menu" className="flex flex-col">{MENU.map(([label, href], index) => <a key={href} href={href} onClick={go} onPointerEnter={() => setOver(index)} onFocus={() => setOver(index)} className={`rounded-2xl py-1 text-[clamp(2.6rem,min(9vw,12svh),6.5rem)] font-semibold leading-[1.02] tracking-[-0.055em] transition-[opacity,translate] duration-500 lg:data-[off=true]:opacity-45 lg:data-[off=false]:translate-x-4 ${light}`} data-off={over !== index}>{label}</a>)}</nav><p className="text-lg">18 Call Lane, Leeds. Tuesday to Saturday from 9.</p></div><Swap name={MENU[over][2]} className="rounded-[2rem] max-lg:hidden" /></div></Drawer></>
  );
}

export default function Barber() {
  const [visit, setVisit] = useState({ cut: "Skin fade", barber: "Dex", day: "Thu", time: "" });
  // A new barber or day keeps the time only if it is still free there.
  const change = (part) => setVisit((now) => { const next = { ...now, ...part }; return { ...next, time: next.time && !taken(next.barber, next.day, TIMES.indexOf(next.time)) ? next.time : "" }; });
  return (
    <Site font={font} light={["#8a4f1d", "#ffffff", "#ffffff", "#1c1511", "#62564d", "#e9e3de", "#f5f2ef", "#d8cfc8"]} dark={["#aa6124", "#ffffff", "#110d0a", "#f7f3ef", "#beb2a8", "#30271f", "#1e1813", "#4a3e34", "#f0b57c"]}>
      <Header />
      <main>
        <Hero visit={visit} change={change} />
        <Cuts visit={visit} change={change} />
        <Book visit={visit} change={change} />
        <Shave />
        <Next visit={visit} />
        <section className={`${wrap} py-16 lg:py-24`}><div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16"><Reveal><h2 className={h2}>The whole list</h2><p className="mt-5 max-w-sm text-lg leading-7 text-secondary">Wash, cut and a proper look in the mirror are in every price. Tips are kind, not expected.</p></Reveal><ul className="grid gap-x-10 sm:grid-cols-2">{LISTED.map(([name, price], order) => <Reveal as="li" key={name} order={order % 4} className="flex items-baseline justify-between border-b border-border py-4 text-xl font-medium">{name}<span className="font-semibold tabular-nums">{euro(price)}</span></Reveal>)}</ul></div></section>
        <section className="px-4 sm:px-6"><div className="relative mx-auto max-w-[77rem]"><Photo name="barber-shop" alt="Three barbers at work in a dark shop with leather chairs" className="h-[28rem] rounded-[2.5rem] sm:h-[38rem]" /><div className="rounded-[2rem] bg-card p-6 max-lg:mt-3 sm:p-8 lg:absolute lg:bottom-5 lg:left-5 lg:w-96"><h2 className="text-4xl font-semibold tracking-[-0.045em]">18 Call Lane</h2><dl className="mt-5 grid gap-1 text-lg">{[["Tuesday to Friday", "9 to 19"], ["Saturday", "9 to 17"], ["Sunday, Monday", "closed"]].map(([day, time]) => <div key={day} className="flex justify-between"><dt className="text-secondary">{day}</dt><dd className="font-semibold">{time}</dd></div>)}</dl></div></div></section>
        <section id="questions" className={`${wrap} grid gap-10 py-16 lg:grid-cols-[1fr_1.5fr] lg:py-24`}><Reveal><h2 className={`${h2} lg:sticky lg:top-28`}>Asked in the chair</h2></Reveal><Faq items={FAQ} /></section>
        <section id="contact" className="px-4 pb-4 sm:px-6"><div className="mx-auto grid max-w-[77rem] gap-10 rounded-[2.5rem] bg-card p-6 sm:p-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16"><div className="flex flex-col justify-between gap-8"><h2 className={h2}>{visit.time ? "Your name, and it is yours" : "Write to us"}</h2><ul className="grid gap-2">{[["Cut", `${visit.cut}, ${euro(CUTS[visit.cut][0])}`, "#cuts"], ["Barber", visit.barber, "#book"], ["Time", visit.time ? `${visit.day}, ${visit.time}` : "Not chosen yet", "#book"]].map(([label, value, href]) => <li key={label}><a href={href} className={`flex min-h-16 items-center justify-between gap-4 rounded-[1.5rem] bg-background px-5 text-lg transition-colors hover:bg-muted ${focus}`}><span className="text-secondary">{label}</span><b className="text-right font-semibold">{value}</b></a></li>)}</ul></div><Ask button={visit.time ? "Book it" : "Send it"} done={visit.time ? `${visit.barber} sees you on ${visit.day} at ${visit.time}. A reminder comes the day before.` : "We write back with the next free times."} text="Anything about your hair or skin?" /></div></section>
      </main>
      <footer className="mt-12 bg-[#1c1511] text-white lg:mt-20"><ul aria-hidden="true" className="grid grid-cols-3 sm:grid-cols-6">{["barber-comb", "barber-tools", "barber-line", "barber-razor", "barber-bench", "barber-skin"].map((photo, index) => <li key={photo} className={index > 2 ? "max-sm:hidden" : ""}><img src={`/gallery/photos/${photo}.webp`} alt="" loading="lazy" className="aspect-square w-full object-cover" /></li>)}</ul><div className={`${wrap} flex flex-col items-center gap-8 py-14 text-center lg:py-20`}><p className="text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-6xl">18 Call Lane, Leeds</p><p className="text-lg leading-7">Tuesday to Friday 9 to 19, Saturday 9 to 17<br /><a href="mailto:chair@combworth.example" className="font-semibold underline underline-offset-4">chair@combworth.example</a></p><Go href="#book" className="bg-white! text-[#1c1511]!">Book a chair</Go><nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-7">{LINKS.map(([label, href]) => <a key={href} href={href} className="flex min-h-9 items-center font-semibold underline-offset-4 hover:underline">{label}</a>)}</nav><p className="text-sm">Combworth. A sample site with sample prices.</p></div></footer>
    </Site>
  );
}
