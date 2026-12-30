"use client";

import { useEffect, useState } from "react";
import { Wix_Madefor_Display } from "next/font/google";
import { AnimatePresence, motion } from "framer-motion";
import { Slider } from "@neuctra/ui";
import { ArrowUpRight, Check, Footprints, MonitorSmartphone, Pause, Play, Sofa, X } from "lucide-react";
import { Ask, EASE, Faq, focus, Photo, Picks, press, Reveal, Site, SPRING, Swap, wrap } from "./siteKit";
import { Pop } from "./sheetKit";

const font = Wix_Madefor_Display({ subsets: ["latin"], display: "swap", preload: false });
const LINKS = [["Find your person", "#people"], ["One session", "#session"], ["Breathe", "#breathe"], ["Costs", "#costs"], ["Questions", "#questions"]];
const h2 = "text-balance text-4xl font-medium leading-[1.04] tracking-[-0.045em] sm:text-6xl";
const card = "rounded-[1.75rem] bg-card";
const TOPICS = ["Worry", "Low mood", "Sleep", "Grief", "Work stress", "Couples", "Anger", "New parents"];
const WAYS = [["Room", "In the room", Sofa], ["Video", "By video", MonitorSmartphone], ["Walk", "On a walk", Footprints]];

// Name, photo, alt text, topics, ways to meet, free times, one line about them.
const PEOPLE = [
  ["Peter Lindqvist", "calm-peter", "A man with glasses and a yellow jumper, smiling", ["Worry", "Work stress", "Sleep"], ["Room", "Video"], ["Mon 9:00", "Tue 17:30", "Thu 12:00"], "Was an engineer for twenty years. Likes a clear plan."],
  ["Omar Haddad", "calm-omar", "A smiling man with a beard and a wool hat", ["Low mood", "Grief", "Anger"], ["Room", "Walk"], ["Tue 10:00", "Wed 16:00", "Fri 8:30"], "Often starts by walking. Talking is easier side by side."],
  ["Ravi Menon", "calm-ravi", "A man with grey hair and a blue roll-neck", ["Couples", "New parents", "Anger"], ["Room", "Video"], ["Mon 18:00", "Wed 19:00", "Sat 10:00"], "Sees couples in the evening, when the children are asleep."],
  ["Tom Wells", "calm-tom", "A man with a dark beard laughing in the sun", ["Sleep", "Low mood", "New parents"], ["Video", "Walk"], ["Tue 7:30", "Thu 20:00", "Fri 13:00"], "Works early and late, for people with odd hours."],
];

// From minute, photo, alt text, title, text.
const SESSION = [
  [0, "calm-garden", "Two wooden chairs in a green garden", "You arrive", "There is tea. Nobody else is in the waiting room, we plan it like that."],
  [5, "calm-chair", "A pale armchair beside a tall window with plants", "How was the week?", "You start where you like. Silence is fine too."],
  [15, "calm-room", "Evening sun on an armchair in a warm room", "The part that matters", "One thing, looked at slowly. We ask questions and write very little."],
  [40, "calm-walk", "A man walking down a road between tall trees", "Something to try", "One small thing for the week. It is not homework, and nobody checks."],
  [47, "calm-lavender", "Lavender flowers in front of blue hills", "Out again", "We agree on the next time. Take five minutes in the garden if you need them."],
];
const BREATH = [["Breathe in", 4], ["Hold", 4], ["Breathe out", 6]];
const COSTS = [["First call", "Free", "Twenty minutes, to see if we fit."], ["One session", "€85", "Fifty minutes, for one person."], ["Couples", "€120", "Seventy-five minutes, for two."], ["Low income", "€35", "Eight places each week. Just ask, we need no papers."]];
const FAQ = [["Does anyone find out?", "No. What you say stays in the room. The only exception is when somebody is in danger, and then we tell you first."], ["How many sessions do I need?", "Many people come eight to twelve times. We look at it together after the fourth."], ["What if we do not get on?", "Then you change. Tell us in one line, and you do not have to say why."], ["Can you prescribe medicine?", "No, we are therapists and not doctors. We can write to your doctor if you want that."], ["What if I cannot make it?", "Tell us a day before and it costs nothing."]];

/** A corner of the page cut into a photo. The two small spans round the inner corners. */
function Notch({ at, children }) {
  const left = at === "left";
  const inner = `absolute size-6 ${left ? "bg-[radial-gradient(circle_at_100%_100%,transparent_1.45rem,var(--background)_1.5rem)]" : "bg-[radial-gradient(circle_at_0%_100%,transparent_1.45rem,var(--background)_1.5rem)]"}`;
  return <div className={`absolute top-0 z-10 flex h-16 items-center bg-background sm:h-20 ${left ? "left-0 rounded-br-3xl pr-5" : "right-0 rounded-bl-3xl pl-5"}`}><span aria-hidden="true" className={`${inner} top-0 ${left ? "-right-6" : "-left-6"}`} /><span aria-hidden="true" className={`${inner} -bottom-6 ${left ? "left-0" : "right-0"}`} />{children}</div>;
}

function Mark() {
  return <svg aria-hidden="true" viewBox="0 0 32 32" className="size-8 shrink-0 fill-primary">{[0, 72, 144, 216, 288].map((turn) => <ellipse key={turn} cx="16" cy="8.5" rx="4.6" ry="7.5" transform={`rotate(${turn} 16 16)`} />)}</svg>;
}

/** Choose what it is about and how to meet. The best match moves to the front. */
function People({ choice, setChoice }) {
  const [topics, setTopics] = useState(["Sleep"]);
  const [way, setWay] = useState("");
  const list = PEOPLE.map((person) => ({ person, hits: person[3].filter((topic) => topics.includes(topic)).length, meets: !way || person[4].includes(way) })).sort((a, b) => b.meets - a.meets || b.hits - a.hits);
  return (
    <section id="people" className={`${wrap} py-20 lg:py-28`}>
      <h2 className={h2}>What is it about?</h2>
      <div role="group" aria-label="What is it about" className="mt-8 flex flex-wrap gap-2">{TOPICS.map((topic) => { const on = topics.includes(topic); return <button key={topic} type="button" aria-pressed={on} onClick={() => setTopics(on ? topics.filter((item) => item !== topic) : [...topics, topic])} className={`flex min-h-14 cursor-pointer items-center gap-2 rounded-full px-6 text-lg font-medium ${press} ${focus} ${on ? "bg-primary text-primary-foreground" : "bg-card"}`}>{on && <Check size={18} aria-hidden="true" />}{topic}</button>; })}</div>
      <div role="group" aria-label="How do you want to meet" className="mt-3 flex flex-wrap gap-2">{WAYS.map(([key, label, Icon]) => <button key={key} type="button" aria-pressed={way === key} onClick={() => setWay(way === key ? "" : key)} className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-full border-2 px-5 font-medium ${press} ${focus} ${way === key ? "border-primary bg-primary text-primary-foreground" : "border-foreground/40"}`}><Icon size={18} aria-hidden="true" />{label}</button>)}</div>
      <p aria-live="polite" className="sr-only">{list[0].person[0]} fits best</p>
      <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{list.map(({ person: [name, photo, alt, about, ways, times, text], hits, meets }, order) => <motion.li layout key={name} transition={SPRING} className={`${card} flex flex-col p-2`}>
        <div className="relative"><Photo name={photo} alt={alt} className={`aspect-square rounded-[1.4rem] ${meets ? "" : "grayscale"}`} />{order === 0 && hits > 0 && <span className="absolute left-3 top-3 rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground">Fits best</span>}</div>
        <div className="flex flex-1 flex-col p-4"><h3 className="text-2xl font-semibold tracking-[-0.04em]">{name}</h3><p className="mt-2 leading-6 text-secondary">{text}</p><p className="mt-4 text-sm font-medium">{about.join(", ")}</p><p className="mb-5 mt-1 text-sm text-secondary">{meets ? WAYS.filter(([key]) => ways.includes(key)).map(([, label]) => label).join(", ") : `Not ${WAYS.find(([key]) => key === way)[1].toLowerCase()}`}</p>
          <div role="group" aria-label={`Free times with ${name}`} className="mt-auto grid gap-1.5">{times.map((time) => { const on = choice.name === name && choice.time === time; return <a key={time} href="#contact" aria-label={`${time} with ${name}`} aria-current={on || undefined} onClick={() => setChoice({ name, time })} className={`flex min-h-11 items-center justify-between rounded-full px-5 font-medium transition-colors ${focus} ${on ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-border"}`}>{time}{on ? <Check size={17} aria-hidden="true" /> : <ArrowUpRight size={17} aria-hidden="true" />}</a>; })}</div></div>
      </motion.li>)}</ul>
    </section>
  );
}

/** Fifty minutes on a slider. */
function Session() {
  const [minute, setMinute] = useState(15);
  const [, photo, alt, title, text] = SESSION.findLast(([from]) => minute >= from);
  return (
    <section id="session" className="px-3"><div className="rounded-[2rem] bg-card"><div className={`${wrap} grid gap-8 py-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-16`}>
      <Swap name={photo} alt={alt} className="h-[22rem] rounded-[1.75rem] sm:h-[34rem]" />
      <div className="flex flex-col justify-between gap-10"><h2 className={h2}>Fifty minutes, one after the other</h2>
        <div><div className="min-h-40"><p className="text-xl font-medium tabular-nums text-primary">Minute {minute}</p><h3 className="mt-2 text-3xl font-medium tracking-[-0.04em] sm:text-4xl">{title}</h3><p className="mt-3 max-w-md text-lg leading-7 text-secondary">{text}</p></div>
          <Slider label="Move through the session" min={0} max={50} step={1} value={minute} onChange={setMinute} size="lg" /></div></div>
    </div></div></section>
  );
}

/** Four in, four held, six out. */
function Breathe() {
  const [tick, setTick] = useState(-1);
  const on = tick >= 0;
  useEffect(() => {
    if (!on) return;
    const timer = setInterval(() => setTick((now) => now + 1), 1000);
    return () => clearInterval(timer);
  }, [on]);
  const at = on ? tick % 14 : 0;
  const phase = at < 4 ? 0 : at < 8 ? 1 : 2;
  const [label, seconds] = BREATH[phase];
  const left = [4, 8, 14][phase] - at;
  const round = Math.floor(tick / 14) + 1;
  return (
    <section id="breathe" className={`${wrap} py-20 lg:py-28`}><div className="grid items-center gap-12 lg:grid-cols-2">
      <Reveal><h2 className={h2}>Try one minute of breathing</h2><p className="mt-6 max-w-md text-xl leading-8 text-secondary">Four seconds in, four held, six out. Stop whenever it does not feel good.</p>
        <button type="button" onClick={() => setTick(on ? -1 : 0)} className={`mt-8 inline-flex min-h-14 cursor-pointer items-center gap-3 rounded-full bg-primary px-7 text-lg font-semibold text-primary-foreground ${press} ${focus}`}>{on ? <Pause size={19} aria-hidden="true" /> : <Play size={19} aria-hidden="true" />}{on ? "Stop" : "Start"}</button></Reveal>
      <div className="relative mx-auto grid aspect-square w-full max-w-[30rem] place-items-center">{[0, 60, 120, 180, 240, 300].map((turn) => <span key={turn} aria-hidden="true" className="absolute inset-0" style={{ transform: `rotate(${turn}deg)` }}><motion.span initial={false} animate={{ y: on && phase < 2 ? "-80%" : "-45%", scale: on && phase < 2 ? 1 : 0.85 }} transition={{ duration: on ? (phase === 1 ? 0 : seconds) : 0.8, ease: "easeInOut" }} className="absolute left-[31%] top-[31%] size-[38%] rounded-full border-2 border-primary bg-card/60" /></span>)}
        <p className="relative grid size-40 place-items-center content-center rounded-full bg-primary text-center text-primary-foreground"><span aria-live="polite" className="text-lg font-semibold">{on ? label : "Ready?"}</span><span aria-hidden="true" className="text-5xl font-medium tabular-nums tracking-[-0.05em]">{on ? left : 4}</span>{on && <span className="text-sm">Round {round}</span>}</p></div>
    </div></section>
  );
}

export default function Therapy() {
  const [choice, setChoice] = useState({ name: "", time: "" });
  const [how, setHow] = useState("Room");
  const person = PEOPLE.find(([name]) => name === choice.name);
  const options = WAYS.filter(([key]) => !person || person[4].includes(key)).map(([key, label]) => [key, label]);
  // The way chosen before may not be one this person offers.
  const meet = options.some(([key]) => key === how) ? how : options[0][0];
  return (
    <Site font={font} offset="1rem" light={["#4a2f8f", "#ffffff", "#cbbcf3", "#1c1530", "#433a5e", "#ebe4fd", "#fbfaff", "#d6c9f7"]} dark={["#7e60cb", "#ffffff", "#150f27", "#f4f0ff", "#c3b9df", "#322851", "#231a3d", "#46396d", "#c9b6ff"]}>
      <main>
        <section className="p-3"><div className="relative flex min-h-[min(calc(100svh-1.5rem),56rem)] flex-col items-center justify-start overflow-hidden rounded-[2rem] px-4 pb-10 pt-28 text-center text-[#1c1530] sm:pt-28">
          <picture><source media="(max-width: 640px)" srcSet="/gallery/photos/calm-hero-phone.webp" /><motion.img initial={{ scale: 1.1 }} animate={{ scale: 1 }} transition={{ duration: 2, ease: EASE }} src="/gallery/photos/calm-hero.webp" alt="A field of purple heather with one tree in the morning mist" width={1800} height={1200} fetchPriority="high" className="absolute inset-0 size-full object-cover object-[30%_0%]" /></picture>
          <Notch at="left"><a href="#top" className={`flex items-center gap-2 rounded-full px-2 text-2xl font-semibold tracking-[-0.05em] text-foreground ${focus}`}><Mark />Harebell</a></Notch>
          <Notch at="right"><nav aria-label="Main" className="hidden items-center gap-1 text-foreground lg:flex">{LINKS.slice(0, 4).map(([label, href]) => <a key={href} href={href} className={`flex min-h-11 items-center rounded-full px-4 font-medium transition-colors hover:bg-card ${focus}`}>{label}</a>)}</nav>
            <Pop label="Menu" side="left" size="min(90vw, 24rem)" button="min-h-12 rounded-full bg-primary px-5 font-semibold text-primary-foreground lg:hidden" icon="Menu" panel="bg-background text-foreground">{(go, close) => <div className="flex min-h-full flex-col justify-between p-5"><div className="flex items-center justify-between"><Mark /><button type="button" aria-label="Close menu" onClick={close} className={`grid size-12 cursor-pointer place-items-center rounded-full bg-card ${focus}`}><X size={20} aria-hidden="true" /></button></div><nav aria-label="Menu" className="grid justify-items-start gap-2">{LINKS.map(([label, href], order) => <motion.a key={href} href={href} onClick={go} initial={{ width: "4rem" }} animate={{ width: `${68 + (order % 3) * 16}%` }} transition={{ ...SPRING, delay: 0.1 + order * 0.05 }} className={`flex min-h-16 items-center overflow-hidden whitespace-nowrap rounded-full bg-card px-6 text-2xl font-medium tracking-[-0.04em] ${focus}`}>{label}</motion.a>)}</nav><a href="#contact" onClick={go} className={`grid min-h-14 place-items-center rounded-full bg-primary text-lg font-semibold text-primary-foreground ${focus}`}>Book a free call</a></div>}</Pop></Notch>
          <h1 className="relative max-w-4xl text-balance text-[clamp(2.9rem,6vw,5.6rem)] font-medium leading-[0.98] tracking-[-0.055em]">Talking therapy in Utrecht and by video</h1>
          <a href="#people" className="relative mt-8 inline-flex min-h-14 items-center gap-3 rounded-full bg-[#1c1530] pl-7 pr-2 text-lg font-semibold text-white transition-transform active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#1c1530]">Find your person<span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-[#cbbcf3] text-[#1c1530]"><ArrowUpRight size={20} /></span></a>
        </div></section>
        <People choice={choice} setChoice={setChoice} />
        <Session />
        <Breathe />
        <section id="costs" className={wrap}><h2 className={h2}>What it costs</h2><ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{COSTS.map(([name, price, text], order) => <Reveal as="li" key={name} order={order} className={`flex min-h-64 flex-col justify-between rounded-[1.75rem] p-6 ${order ? "bg-card" : "bg-primary text-primary-foreground"}`}><h3 className="text-xl font-medium">{name}</h3><div><p className="text-6xl font-medium tracking-[-0.06em]">{price}</p><p className={`mt-3 min-h-12 leading-6 ${order ? "text-secondary" : ""}`}>{text}</p></div></Reveal>)}</ul></section>
        <section id="questions" className={`${wrap} grid gap-10 py-20 lg:grid-cols-[1fr_1.5fr] lg:py-28`}><div><h2 className={h2}>Before you write to us</h2><p className={`${card} mt-8 max-w-md p-6 text-lg leading-7`}><strong className="font-semibold">In danger right now?</strong> Please call 112, or your local emergency number. We do not answer messages at night.</p></div><Faq items={FAQ} item="rounded-[1.75rem] bg-card" /></section>
        <section id="contact" className={wrap}><div className={`${card} grid gap-3 p-2 lg:grid-cols-[1fr_1.35fr]`}><div className="relative min-h-72 overflow-hidden rounded-[1.4rem]"><Swap name={person ? person[1] : "calm-chair"} alt={person ? person[2] : "A pale armchair beside a tall window with plants"} className="absolute! inset-0" /></div>
          <div className="p-4 sm:p-8"><h2 className={h2}>Book the free call</h2><p aria-live="polite" className="mb-7 mt-4 text-lg leading-7 text-secondary">{person ? `${choice.time} with ${choice.name}. Twenty minutes, no payment.` : "Twenty minutes, no payment. We find a time that suits you."}</p>
            <Ask button="Book the call" done={person ? `${choice.name} calls you on ${choice.time}.` : "We write back today with two times."} text="One line about what is going on, if you like" extra={<div className="sm:col-span-2"><p className="mb-2 font-medium">Later, meet</p><Picks label="Later, meet" value={meet} onChange={setHow} options={options} off="bg-muted" /></div>} /></div></div></section>
      </main>
      <footer className="p-3 pt-20 lg:pt-28"><div className="relative overflow-hidden rounded-[2rem]"><img src="/gallery/photos/calm-field.webp" alt="" loading="lazy" width={1600} height={1067} className="h-[26rem] w-full object-cover sm:h-[34rem]" />
        <div className="bg-background pt-3 sm:absolute sm:bottom-0 sm:left-1/2 sm:w-[min(44rem,86%)] sm:-translate-x-1/2 sm:rounded-t-[2rem] sm:px-10 sm:pb-4 sm:pt-8"><div className="flex flex-wrap items-center justify-between gap-5"><p className="flex items-center gap-2 text-3xl font-semibold tracking-[-0.05em]"><Mark />Harebell</p><address className="text-lg not-italic leading-7">Oudegracht 0, Utrecht<br /><a href="mailto:hello@harebell.example" className={`underline underline-offset-4 ${focus}`}>hello@harebell.example</a></address></div><nav aria-label="Footer" className="mt-5 flex flex-wrap gap-x-6">{LINKS.map(([label, href]) => <a key={href} href={href} className={`flex min-h-11 items-center font-medium underline-offset-4 hover:underline ${focus}`}>{label}</a>)}</nav><p className="mt-2 text-sm text-secondary">A sample practice. The people, times and prices are made up.</p></div></div></footer>
    </Site>
  );
}
