"use client";

import { useState } from "react";
import { Bodoni_Moda, Mulish } from "next/font/google";
import { AnimatePresence, motion } from "framer-motion";
import { Switch } from "@neuctra/ui";
import { ArrowLeft, ArrowRight, CalendarDays, Menu as MenuIcon, X } from "lucide-react";
import { Ask, EASE, euro, Faq, focus, Num, Photo, Picks, press, Reveal, Site, SPRING, Swap, wrap } from "./siteKit";
import { Count, Pop } from "./sheetKit";

const font = Mulish({ subsets: ["latin"], display: "swap", preload: false });
const serif = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], display: "swap", preload: false });
const LINKS = [["The club", "#club"], ["The course", "#course"], ["Tee times", "#tee"], ["Membership", "#join"], ["Questions", "#questions"], ["Contact", "#contact"]];
const h2 = `${serif.className} text-balance text-4xl leading-[1.05] tracking-[-0.02em] sm:text-6xl`;
const gold = "text-[#7d5f08] dark:text-[#e0bd55]";
const pill = "inline-flex min-h-13 items-center justify-center gap-2 rounded-full px-7 text-sm font-bold uppercase tracking-[0.06em]";

const WHY = [["The ground", "Sand under the grass, so it drains in an hour. We play all year and close about six days for snow.", "golf-path", "A path winding through a rolling green course"], ["Your pace", "Ten minutes between groups instead of seven. Nobody stands behind you and sighs.", "golf-swing", "A golfer in a turquoise shirt at the end of his swing"], ["The buggies", "Twelve electric ones. Free for members over seventy and for anyone with a bad knee.", "golf-cart", "A white golf buggy in front of tall trees"], ["The last green", "The eighteenth ends under the terrace. People watch, and they clap for bad putts too.", "golf-flag", "A flag on a wide green below a hill"]];
// Name, par, metres from the white tees, stroke index, what to know.
const HOLES = [["First Light", 4, 342, 11, "Wide and kind. Aim at the lone pine and breathe out."], ["Gorse", 4, 378, 5, "The yellow bushes on the right keep what they catch."], ["The Pond", 3, 148, 17, "It looks further than it is. Take the club you first thought of."], ["Long Meadow", 5, 498, 7, "Three calm shots beat two brave ones here."], ["Quarry", 4, 361, 9, "Stay left of the old wall. The right side falls away."], ["Kennel", 4, 402, 1, "The hardest hole we have. A five is a good score."], ["Postage", 3, 126, 18, "Short, with a green the size of a living room."], ["Ridge", 4, 371, 13, "Your ball disappears over the top. It is usually fine."], ["Home Field", 5, 489, 3, "Wind from the sea most afternoons. Add one club."], ["Orchard", 4, 351, 10, "Apples in September. You may take two."], ["Drovers", 4, 396, 2, "Two bunkers wait where most drives land."], ["Bell", 3, 172, 14, "Ring the bell when you leave the green, the next group cannot see you."], ["Sheepwash", 5, 512, 6, "The stream crosses twice. Lay up, then pitch."], ["Crooked Oak", 4, 333, 16, "Go over the oak or around it. Never through it."], ["Stile", 4, 384, 4, "Uphill all the way. It plays twenty metres longer."], ["Low Bridge", 3, 139, 15, "The bridge is lower than it looks. So is the green."], ["The Climb", 4, 367, 8, "The best view of the day is behind you. Turn round."], ["Clubhouse", 5, 486, 12, "Everyone on the terrace is watching. Enjoy it."]];
const TEES = { White: 1, Yellow: 0.94, Red: 0.84 };
const VIEWS = [["golf-fairway", "A mown fairway between dark trees"], ["golf-ball", "A golf ball on the green with a flag far behind it"], ["golf-walk", "A golfer teeing off below a misty mountain"]];
const DAYS = [["Thu", 7, 65], ["Fri", 8, 65], ["Sat", 9, 85], ["Sun", 10, 85], ["Mon", 11, 55]];
const TIMES = ["7:20", "8:00", "8:40", "9:30", "10:10", "11:00", "12:40", "13:50", "15:10", "16:20"];
const PLANS = [["Weekday", 1150, "Monday to Friday, all eighteen holes", "Five guest rounds a year"], ["Full", 1890, "Every day, with first pick of the tee times", "Ten guest rounds and the winter league"], ["Under thirty", 640, "The full membership, for less", "Two lessons with the club teacher"]];
const FAQ = [["Can I play without being a member?", "Yes. About a third of our tee times go to visitors, also at the weekend."], ["Do I need a handicap?", "No. We only ask that you have played a full round somewhere before. If not, start with a lesson."], ["What should I wear?", "Clothes you can swing in and shoes that do not cut the grass. Jeans are fine, football boots are not."], ["What if it rains?", "If the course closes you get your money back. If it is only wet, bring a towel."], ["Can my children come?", "From six years. They play for free after four in the afternoon with an adult."]];

const Eyebrow = ({ children, both, className = "" }) => <p className={`flex items-center gap-4 text-sm font-bold uppercase tracking-[0.06em] ${both ? "justify-center" : ""} ${className}`}><span aria-hidden="true" className="h-px w-10 bg-current" />{children}{both && <span aria-hidden="true" className="h-px w-10 bg-current" />}</p>;

function Header() {
  const round = "border border-white/25 bg-[#1f2e27] text-white";
  return (
    <header className="sticky top-0 z-40 h-0"><div className="flex justify-between p-4 sm:p-6">
      <Pop label="Menu" side="top" size="100dvh" button={`grid size-13 place-items-center rounded-full ${round}`} icon={<MenuIcon size={20} aria-hidden="true" />} panel="bg-[#1f2e27] text-white">{(go, close) => (
        <div className="flex min-h-full flex-col p-4 sm:p-6"><button type="button" aria-label="Close menu" onClick={close} className={`grid size-13 cursor-pointer place-items-center rounded-full border border-white/25 focus-visible:outline-3 focus-visible:outline-white`}><X size={20} aria-hidden="true" /></button>
          <nav aria-label="Menu" className="m-auto grid gap-1 py-8 text-center">{LINKS.map(([label, href], index) => <motion.a key={href} href={href} onClick={go} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 + index * 0.05, duration: 0.5, ease: EASE }} className={`${serif.className} rounded-xl px-6 py-1.5 text-4xl transition-colors hover:text-[#e0bd55] focus-visible:outline-3 focus-visible:outline-white sm:text-6xl`}>{label}</motion.a>)}</nav>
          <div className="text-center"><Eyebrow both className="text-[#e0bd55]">Talk to us</Eyebrow><p className="mt-3 flex flex-wrap justify-center gap-x-6"><a href="mailto:hello@fernhill.example" className="underline-offset-4 hover:underline">hello@fernhill.example</a><a href="tel:+3530000000" className="underline-offset-4 hover:underline">000 000 0000</a></p></div></div>
      )}</Pop>
      <a href="#join" className={`${pill} min-h-13 ${round} ${press} ${focus}`}>Join us</a>
    </div></header>
  );
}

function Why() {
  const [at, setAt] = useState(0);
  const [title, text, photo, alt] = WHY[at];
  const arrow = `grid size-14 cursor-pointer place-items-center rounded-full border border-foreground/30 transition-colors hover:bg-foreground hover:text-background ${focus}`;
  return (
    <section id="club" className={`${wrap} py-20 lg:py-28`}><div className="grid gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
      <div className="flex flex-col justify-between gap-10"><div><Eyebrow>The club</Eyebrow><h2 className={`${h2} mt-6`}><em className={gold}>Why</em> people stay at Fernhill</h2></div>
        <div><div aria-live="polite" className="min-h-44"><AnimatePresence mode="wait" initial={false}><motion.div key={at} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}><h3 className={`${serif.className} text-3xl`}><span className={gold}>{`0${at + 1}. `}</span>{title}</h3><p className="mt-4 max-w-md text-lg leading-8 text-secondary">{text}</p></motion.div></AnimatePresence></div>
          <div className="mt-6 flex items-center gap-3"><button type="button" aria-label="Previous reason" onClick={() => setAt((at + 3) % 4)} className={arrow}><ArrowLeft size={20} aria-hidden="true" /></button><button type="button" aria-label="Next reason" onClick={() => setAt((at + 1) % 4)} className={arrow}><ArrowRight size={20} aria-hidden="true" /></button></div></div></div>
      <div><Swap name={photo} alt={alt} className="aspect-[4/3]" /><div aria-hidden="true" className="mt-5 h-px bg-border"><motion.div animate={{ x: `${at * 100}%` }} transition={SPRING} className="h-[3px] w-1/4 -translate-y-px bg-foreground" /></div></div>
    </div></section>
  );
}

/** Every bar is a hole, as tall as the hole is long. */
function Course() {
  const [hole, setHole] = useState(5);
  const [tee, setTee] = useState("White");
  const [name, par, metres, index, note] = HOLES[hole];
  const long = (value) => Math.round(value * TEES[tee]);
  const [photo, alt] = VIEWS[hole % 3];
  const total = HOLES.reduce((sum, item) => sum + long(item[2]), 0);
  return (
    <section id="course" className="bg-[#1f2e27] text-white"><div className={`${wrap} py-20 lg:py-28`}>
      <div className="flex flex-wrap items-end justify-between gap-8"><div><Eyebrow className="text-[#e0bd55]">The course</Eyebrow><h2 className={`${h2} mt-6`}><em className="text-[#e0bd55]">Eighteen</em> holes, par 72</h2></div>
        <div><p className="mb-3 text-white/80"><Num value={total} format={(value) => Math.round(value).toLocaleString("en-IE")} /> metres from the {tee.toLowerCase()} tees</p><Picks label="Tees" value={tee} onChange={setTee} options={Object.keys(TEES)} chip="min-h-11 rounded-full px-5 text-sm font-bold" on="bg-[#d8b13c] text-[#17201b]" off="border border-white/30 text-white" /></div></div>
      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.9fr] lg:gap-14"><Swap name={photo} alt={alt} className="aspect-[4/3] lg:aspect-auto lg:min-h-[30rem]" />
        <div className="flex flex-col justify-between gap-10">
          <div aria-live="polite" className="grid gap-6 sm:grid-cols-[auto_1fr] sm:gap-10"><p className={`${serif.className} text-[7rem] leading-[0.8] text-[#e0bd55] sm:text-[10rem]`}>{hole + 1}</p><div><h3 className={`${serif.className} text-3xl sm:text-4xl`}>{name}</h3><p className="mt-3 max-w-md text-lg leading-7 text-white/85 sm:min-h-14">{note}</p><dl className="mt-5 flex gap-8">{[["Par", par], ["Metres", long(metres)], ["Stroke index", index]].map(([label, value]) => <div key={label}><dt className="text-sm text-white/75">{label}</dt><dd className="mt-1 text-3xl font-semibold"><Num value={value} /></dd></div>)}</dl></div></div>
          <div role="group" aria-label="Choose a hole" className="grid h-60 grid-cols-9 items-end gap-x-1 gap-y-3 max-sm:h-80 sm:grid-cols-[repeat(18,minmax(0,1fr))]">{HOLES.map((item, order) => <button key={item[0]} type="button" aria-pressed={order === hole} aria-label={`Hole ${order + 1}, ${item[0]}`} onClick={() => setHole(order)} onPointerEnter={(event) => event.pointerType === "mouse" && setHole(order)} className="group flex h-36 cursor-pointer flex-col justify-end gap-2 text-sm font-bold focus-visible:outline-3 focus-visible:outline-white sm:h-full"><motion.span aria-hidden="true" initial={false} animate={{ height: `${long(item[2]) / 5.6}%` }} transition={SPRING} className={`block transition-colors duration-300 ${order === hole ? "bg-[#d8b13c]" : "bg-white/25 group-hover:bg-white/50"}`} />{order + 1}</button>)}</div>
        </div></div>
    </div></section>
  );
}

function Tee() {
  const [day, setDay] = useState(2);
  const [time, setTime] = useState("9:30");
  const [players, setPlayers] = useState(2);
  const [cart, setCart] = useState(false);
  const [held, setHeld] = useState(false);
  const change = (set) => (value) => { set(value); setHeld(false); };
  const [name, date, price] = DAYS[day];
  // Sample bookings: some places are gone. Replace with your own tee sheet.
  const free = (order) => 4 - ((order * 3 + day * 5) % 5);
  const open = TIMES.filter((_, order) => free(order) >= players);
  const chosen = open.includes(time) ? time : open[0];
  return (
    <section id="tee" className={`${wrap} py-20 lg:py-28`}><div className="grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
      <div><Eyebrow>Tee times</Eyebrow><h2 className={`${h2} mt-6`}><em className={gold}>Book</em> a round</h2>
        <div role="group" aria-label="Day" className="mt-10 grid grid-cols-5 border-y border-border">{DAYS.map(([label, number, cost], order) => <button key={label} type="button" aria-pressed={order === day} onClick={() => change(setDay)(order)} className={`relative cursor-pointer py-4 text-center transition-colors ${focus} ${order === day ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}><span className="block text-sm font-bold">{label}</span><span className={`${serif.className} block text-3xl sm:text-4xl`}>{number}</span><span className="text-sm">{euro(cost)}</span></button>)}</div>
        <div role="group" aria-label="Time" className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-5">{TIMES.map((slot, order) => { const left = free(order); return <button key={slot} type="button" disabled={left < players} aria-pressed={slot === chosen} onClick={() => change(setTime)(slot)} className={`min-h-20 cursor-pointer border text-left px-4 transition-colors disabled:cursor-not-allowed disabled:border-transparent disabled:bg-muted disabled:text-secondary ${focus} ${slot === chosen ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground"}`}><span className="block text-xl font-bold tabular-nums">{slot}</span><span className="text-sm">{left ? `${left} ${left > 1 ? "places" : "place"}` : "Full"}</span></button>; })}</div></div>
      <div className="flex flex-col justify-between gap-8 bg-card p-6 sm:p-10"><div className="grid gap-5"><div className="flex items-center justify-between gap-4"><span className="text-lg font-bold">Players</span><Count label="Players" min={1} max={4} value={players} onChange={change(setPlayers)} /></div><div className="border-t border-border pt-5"><Switch label="A buggy for 30 euros" checked={cart} onCheckedChange={change(setCart)} className="w-full" labelClassName="w-full justify-between" textClassName="text-lg font-bold" /></div></div>
        <div aria-live="polite"><p className="text-lg text-secondary">{name} {date} May, {chosen}</p><p className={`${serif.className} mt-1 text-7xl`}><Num value={price * players + (cart ? 30 : 0)} format={euro} /></p><button type="button" onClick={() => setHeld(true)} className={`${pill} mt-6 w-full cursor-pointer bg-primary text-primary-foreground ${press} ${focus}`}>{held ? "Your place is held" : "Hold this time"}</button><p className="mt-3 min-h-12 text-secondary">{held ? "Pay at the desk when you arrive. Be here twenty minutes before." : "Nothing to pay now."}</p></div></div>
    </div></section>
  );
}

export default function Golf() {
  return (
    <Site font={font} offset="0rem" light={["#8c701c", "#ffffff", "#f6f0e8", "#1b2620", "#56605a", "#e9e0d3", "#fffaf2", "#d6cbbb"]} dark={["#8c701c", "#ffffff", "#141d18", "#f4efe6", "#b3beb7", "#24332b", "#1d2a23", "#3a4a41", "#d8b13c"]}>
      <Header />
      <main>
        <section className="relative flex h-svh max-h-[58rem] min-h-[38rem] flex-col overflow-hidden bg-[#1f2e27] text-center text-white"><picture><source media="(max-width: 640px)" srcSet="/gallery/photos/golf-hero-phone.webp" /><motion.img initial={{ scale: 1.1 }} animate={{ scale: 1 }} transition={{ duration: 2, ease: EASE }} src="/gallery/photos/golf-hero.webp" alt="A golf course with a round green, trees and hills behind it" width={1700} height={1133} fetchPriority="high" className="absolute inset-0 size-full object-cover" /></picture><div aria-hidden="true" className="absolute inset-0 bg-[#16221c]/60" />
          <a href="#top" className={`${serif.className} relative mx-auto mt-5 text-2xl leading-none focus-visible:outline-3 focus-visible:outline-white sm:mt-7 sm:text-3xl`}><em>Fern</em>hill</a>
          <div className="relative m-auto px-4"><Eyebrow both className="text-[#f0d27a]">Open to visitors all year</Eyebrow><h1 className={`${serif.className} mx-auto mt-6 max-w-5xl text-balance text-[clamp(3rem,8vw,7.5rem)] leading-[0.98] tracking-[-0.03em]`}>Fernhill Golf Club <em className="block">in the Wicklow hills</em></h1><a href="#join" className={`${pill} mt-9 bg-primary text-primary-foreground ${press} focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white`}>Apply for membership</a></div>
          <a href="#tee" className={`${pill} relative mx-auto mb-8 border border-white/25 bg-[#1f2e27] ${press} focus-visible:outline-3 focus-visible:outline-white`}><CalendarDays size={18} aria-hidden="true" />Book a tee time</a></section>
        <Why />
        <Course />
        <Tee />
        <section id="join" className={`${wrap} pb-20 lg:pb-28`}><div className="grid gap-10 border-t border-border pt-16 lg:grid-cols-[1fr_2fr] lg:gap-20"><div><Eyebrow>Membership</Eyebrow><h2 className={`${h2} mt-6`}><em className={gold}>Three</em> ways to belong</h2><p className="mt-6 max-w-sm text-lg leading-8 text-secondary">No joining fee. You can leave at the end of any season.</p></div>
          <ul>{PLANS.map(([name, price, first, second], order) => <Reveal as="li" key={name} order={order} className="border-b border-border first:border-t"><a href="#contact" className={`group grid gap-x-8 gap-y-3 py-8 transition-[padding,background-color] duration-500 hover:bg-card hover:px-6 sm:grid-cols-[1fr_1.3fr_auto] sm:items-center ${focus}`}><h3 className={`${serif.className} text-4xl`}>{name}</h3><p className="leading-7 text-secondary">{first}.<br />{second}.</p><p className="flex items-center gap-4 text-2xl font-semibold">{euro(price)}<ArrowRight size={22} aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-2" /><span className="sr-only">a year, ask to join</span></p></a></Reveal>)}</ul></div></section>
        <section id="questions" className="bg-card"><div className={`${wrap} grid gap-10 py-20 lg:grid-cols-[1.4fr_1fr] lg:gap-20 lg:py-28`}><div><Eyebrow>Questions</Eyebrow><h2 className={`${h2} mt-6`}><em className={gold}>Before</em> you come</h2><Faq items={FAQ} className="mt-10 space-y-0!" item="border-t border-border" mark="border border-border" /></div><Photo name="golf-house" tall alt="A stone manor house with a domed roof and clipped hedges" className="max-lg:aspect-square lg:min-h-full" /></div></section>
        <section id="contact" className="bg-[#1f2e27] text-white"><div className={`${wrap} grid gap-10 py-20 lg:grid-cols-2 lg:gap-20 lg:py-28`}><div><Eyebrow className="text-[#e0bd55]">Contact</Eyebrow><h2 className={`${h2} mt-6`}><em className="text-[#e0bd55]">Come</em> and see it first</h2><p className="mt-5 max-w-md text-lg leading-8 text-white/85">We walk the course with you for an hour, and then there is coffee.</p><div className="mt-10 [--color-background:#16221c] [--color-border:#5d7267] [--color-card:#16221c] [--color-destructive:#ffb3a8] [--color-foreground:#fff] [--color-input:#5d7267] [--color-muted-foreground:#c6d1cb] [--color-primary-foreground:#fff] [--color-primary:#8c701c] [--color-secondary:#c6d1cb]"><Ask button="Ask for a visit" done="We call you within a day to find a morning that suits you." text="Do you play already?" /></div></div><Photo name="golf-cup" alt="A golf ball beside the hole on a green" className="min-h-80" /></div></section>
      </main>
      <footer className="border-t border-white/20 bg-[#1f2e27] pb-10 pt-16 text-center text-white"><div className={wrap}><Eyebrow both className="text-[#e0bd55]">Since 1931</Eyebrow><p className={`${serif.className} mt-5 text-[clamp(4.5rem,17vw,15rem)] leading-[0.85] tracking-[-0.04em]`}><em>Fern</em>hill</p><nav aria-label="Footer" className="mt-12 flex flex-wrap justify-center gap-x-8 gap-y-1">{LINKS.map(([label, href]) => <a key={href} href={href} className={`${serif.className} flex min-h-11 items-center text-xl underline-offset-8 hover:underline focus-visible:outline-3 focus-visible:outline-white`}>{label}</a>)}</nav><address className="mt-8 not-italic leading-7 text-white/85">Fernhill Road, County Wicklow. Open from 7 until dark.<br /><a href="mailto:hello@fernhill.example" className="underline underline-offset-4">hello@fernhill.example</a></address><p className="mt-8 text-sm text-white/75">A sample site with sample prices.</p></div></footer>
    </Site>
  );
}
