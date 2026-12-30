"use client";

import { useEffect, useRef, useState } from "react";
import { Lexend } from "next/font/google";
import { AnimatePresence, motion } from "framer-motion";
import { Slider } from "@neuctra/ui";
import { ArrowRight, Bell, Check, Menu as MenuIcon, MessageCircle, PackageCheck, RotateCcw, ShoppingCart, X } from "lucide-react";
import { Ask, EASE, euro, Faq, focus, Num, Photo, Picks, press, Reveal, Site, SPRING, wrap } from "./siteKit";
import { Pop } from "./sheetKit";

const font = Lexend({ subsets: ["latin"], display: "swap", preload: false });
const LINKS = [["Moments", "#moments"], ["Your numbers", "#numbers"], ["Set up", "#setup"], ["Price", "#price"], ["Questions", "#questions"]];
const h2 = "text-balance text-4xl font-normal leading-[1.06] tracking-[-0.05em] sm:text-6xl";
const night = "bg-[#0d1524] text-white";
const white = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white";

// The talk in the hero. Each answer: [what the visitor says, next step].
const TALK = {
  start: { say: "Hi Sam, your coffee should be empty by Friday. Same bag again?", photo: true, answers: [["Yes please", "paid"], ["Something stronger?", "strong"], ["Not now", "later"]] },
  strong: { say: "Try the dark one from Huila. Same price, more chocolate, less sleep.", answers: [["Send that one", "paid"], ["I'll stay with mine", "paid"]] },
  later: { say: "No problem. Should I ask again in two weeks?", answers: [["Yes", "end"], ["Please stop", "stop"]] },
  paid: { say: "Done. 14 euros from the card ending 0000, at your door on Thursday.", answers: [["Can it come Friday?", "friday"]] },
  friday: { say: "Moved to Friday, before noon.", answers: [] },
  end: { say: "Talk to you in two weeks, Sam.", answers: [] },
  stop: { say: "You are off the list. No more messages from us.", answers: [] },
};
// Moment, icon, short text, friendly text, what the shop does by hand.
const MOMENTS = [["Left in the basket", ShoppingCart, "Your blue jacket, size M, is still here. Reply YES to buy it.", "Hi Lena, the blue jacket is still waiting for you. We have two left in M. Shall I send one?", "Leaves one hour after the visit. Only once."], ["Running low", RotateCcw, "Coffee empty soon? Reply YES for the same bag, 14 euros.", "Hi Sam, by our maths your coffee ends on Friday. Want the same bag again?", "Counts the days since the last order."], ["Back in stock", Bell, "The green lamp is back. Reply YES and one is yours.", "Good news, Noah. The green lamp came back this morning, and we kept one aside for you.", "Goes to people who asked for it, first come first served."], ["On its way", PackageCheck, "Your parcel arrives today between 14 and 16.", "Hello Mia, your parcel is on the van. It reaches you between 14 and 16. Not home? Just tell me.", "Follows the parcel and answers questions about it."]];
const SETUP = [["Connect your shop", "Ten minutes. We read products, prices and stock, nothing else.", "text-pack", "A shop owner writing at a desk full of boxes"], ["Teach it your voice", "Paste five emails you are proud of. It copies how you talk.", "text-shelf", "A hand reaching for coffee bags on a wooden counter"], ["Ask people first", "A small box at the checkout. Only people who say yes get a message.", "text-man", "A man with a coffee looking at his phone"]];
const FAQ = [["Do customers need an app?", "No. It is a normal text message, and every phone can read it."], ["What if it says something wrong?", "It can only offer products and prices from your shop. When it is not sure, it asks you before it answers."], ["Is this allowed?", "Yes, if people agreed first. We keep the proof, and STOP works in every language."], ["Can I take over a talk?", "At any moment. You type, and the assistant goes quiet until you leave."], ["What if I want to leave?", "Cancel in the settings. You get your customer list and all talks as one file."]];

const Logo = ({ className = "" }) => <span className={`relative inline-block rounded-lg px-3.5 py-2 text-lg font-semibold leading-none tracking-[-0.04em] ${className}`}>Cartnote<span aria-hidden="true" className="absolute -bottom-1.5 right-4 size-3 rotate-45 bg-inherit" /></span>;

/** The three balls take one step round their tracks with every message. */
function Orbits({ step }) {
  const balls = [[210, "#e0352b", 34, 20], [330, "#f0b323", 13, 150], [330, "#2f6bff", 22, 290], [450, "#f0b323", 9, 70]];
  return <svg aria-hidden="true" viewBox="0 0 1000 1000" className="absolute left-1/2 top-[38rem] w-[72rem] max-w-none -translate-x-1/2 -translate-y-1/2 lg:left-[74%] lg:top-1/2"><g fill="none" stroke="#e7b94a" strokeOpacity="0.55" strokeWidth="1.5"><circle cx="500" cy="500" r="210" /><circle cx="500" cy="500" r="330" /><circle cx="500" cy="500" r="450" /></g>{balls.map(([radius, colour, size, from], order) => <motion.g key={order} initial={false} animate={{ rotate: from + step * (order % 2 ? -64 : 52) }} transition={{ duration: 1.3, ease: EASE }} style={{ transformBox: "view-box", transformOrigin: "50% 50%" }}><circle cx={500 + radius} cy="500" r={size} fill={colour} /></motion.g>)}</svg>;
}

function Talk({ onStep }) {
  const [log, setLog] = useState([["them", "start"]]);
  const list = useRef(null);
  const last = log[log.length - 1][1];
  const answers = TALK[last].answers;
  useEffect(() => { if (list.current) list.current.scrollTop = list.current.scrollHeight; }, [log]);
  const reply = (text, next) => { setLog([...log, ["me", text], ["them", next]]); onStep(); };
  return (
    <div className="mx-auto flex h-[35rem] w-full max-w-[21rem] flex-col overflow-hidden rounded-[2.75rem] border-[7px] border-[#2b3850] bg-[#f3f6fb] text-[#0d1524]"><div className="flex items-center gap-3 border-b border-[#cfd8e6] bg-white px-5 py-3.5"><img src="/gallery/photos/text-coffee.webp" alt="" className="size-10 rounded-full object-cover" /><p className="font-medium leading-5">Kiln Coffee<span className="block text-sm font-normal text-[#4d5b73]">Try it, press an answer</span></p></div>
      <div ref={list} role="log" aria-label="Sample talk" tabIndex={0} className="flex-1 space-y-2.5 overflow-y-auto p-4 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-[#1d4fd8]">{log.map(([who, text], order) => <motion.div key={order} initial={order ? { opacity: 0, y: 14, scale: 0.94 } : false} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ ...SPRING, delay: who === "them" && order ? 0.45 : 0 }} className={`w-fit max-w-[85%] overflow-hidden rounded-[1.25rem] text-[0.95rem] leading-6 ${who === "me" ? "ml-auto origin-bottom-right rounded-br-md bg-[#1d4fd8] text-white" : "origin-bottom-left rounded-bl-md bg-white"}`}>{who === "them" && TALK[text].photo && <img src="/gallery/photos/text-bag.webp" alt="A hand holding a paper bag of coffee" className="h-36 w-full object-cover object-[50%_45%]" />}<p className="px-4 py-2.5">{who === "me" ? text : TALK[text].say}</p></motion.div>)}</div>
      <div className="flex min-h-28 flex-wrap content-end gap-2 bg-white p-3">{answers.length ? answers.map(([text, next]) => <button key={text} type="button" onClick={() => reply(text, next)} className={`min-h-11 flex-1 cursor-pointer whitespace-nowrap rounded-full border-2 border-[#1d4fd8] px-4 font-medium text-[#1d4fd8] transition-colors hover:bg-[#1d4fd8] hover:text-white ${press} focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0d1524]`}>{text}</button>) : <button type="button" onClick={() => { setLog([["them", "start"]]); onStep(); }} className={`flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0d1524] px-4 font-medium text-white ${press} focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0d1524]`}><RotateCcw size={16} aria-hidden="true" />Start again</button>}</div></div>
  );
}

function Hero() {
  const [step, setStep] = useState(0);
  return (
    <section className={`relative overflow-hidden ${night}`}><Orbits step={step} /><div className={`${wrap} relative grid gap-12 pb-16 pt-32 lg:min-h-[min(100svh,60rem)] lg:grid-cols-[1.25fr_1fr] lg:items-center lg:pb-12`}><div><h1 className="text-balance text-[clamp(3rem,6.6vw,6.4rem)] font-normal leading-[0.97] tracking-[-0.065em]">Text messages <br className="sm:hidden" />that sell for your <br className="sm:hidden" />online shop</h1><p className="mt-7 max-w-lg max-sm:min-h-24 text-xl leading-8 text-[#ccd6e8]">Cartnote writes to people who said yes, answers their questions and takes the order.</p><div className="mt-9 flex gap-3 max-sm:flex-col max-sm:items-start"><a href="#contact" className={`group flex min-h-14 items-center gap-4 rounded-xl bg-[#1d4fd8] pl-6 pr-3 text-lg font-medium ${press} ${white}`}>Start free<span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-white text-[#1d4fd8] transition-transform duration-500 group-hover:translate-x-1"><ArrowRight size={18} /></span></a><a href="#moments" className={`grid min-h-14 place-items-center rounded-xl border border-white/50 bg-[#0d1524] px-6 text-lg font-medium ${press} ${white}`}>See the messages</a></div></div><Talk onStep={() => setStep(step + 1)} /></div></section>
  );
}

function Moments() {
  const [at, setAt] = useState(0);
  const [tone, setTone] = useState("Friendly");
  const [name, Icon, short, friendly, note] = MOMENTS[at];
  const text = tone === "Short" ? short : friendly;
  return (
    <section id="moments" className={`${wrap} py-20 lg:py-28`}><h2 className={`${h2} max-w-4xl`}>Four moments worth a message</h2><div className="mt-12 grid gap-3 lg:grid-cols-[1fr_1.5fr]"><div role="group" aria-label="Moment" className="grid gap-3 max-sm:grid-cols-2">{MOMENTS.map(([label, Mark], order) => <button key={label} type="button" aria-pressed={order === at} onClick={() => setAt(order)} className={`relative isolate flex min-h-24 cursor-pointer items-center gap-4 rounded-2xl p-5 text-left text-lg font-medium tracking-[-0.03em] max-sm:flex-col max-sm:items-start sm:text-2xl ${press} ${focus} ${order === at ? "text-primary-foreground" : "bg-card"}`}>{order === at && <motion.span layoutId="moment" transition={SPRING} aria-hidden="true" className="absolute inset-0 -z-10 rounded-2xl bg-primary" />}<Mark size={26} strokeWidth={1.6} aria-hidden="true" />{label}</button>)}</div>
      <div className="flex min-h-[28rem] flex-col justify-between gap-8 rounded-2xl bg-card p-6 sm:p-10"><div className="flex flex-wrap items-center justify-between gap-4"><p className="flex items-center gap-3 text-secondary"><Icon size={20} aria-hidden="true" />{name}</p><Picks label="Tone" value={tone} onChange={setTone} options={["Friendly", "Short"]} chip="min-h-11 rounded-xl px-5 font-medium" off="bg-background" /></div>
        <div aria-live="polite"><AnimatePresence mode="wait" initial={false}><motion.p key={text} initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.4, ease: EASE }} className="w-fit max-w-2xl origin-bottom-left rounded-[2rem] rounded-bl-lg bg-background p-6 text-2xl leading-9 tracking-[-0.03em] sm:p-8 sm:text-3xl sm:leading-[1.4]">{text}</motion.p></AnimatePresence></div><p className="flex flex-wrap justify-between gap-3 border-t border-border pt-5 text-secondary"><span>{note}</span><span className="tabular-nums">{text.length} characters, {text.length > 160 ? 2 : 1} text</span></p></div></div></section>
  );
}

function Numbers() {
  const [carts, setCarts] = useState(400);
  const [order, setOrder] = useState(45);
  const [back, setBack] = useState(6);
  const orders = Math.round((carts * back) / 100);
  const cost = 29 + carts * 0.06;
  return (
    <section id="numbers" className="px-3"><div className={`rounded-3xl ${night}`}><div className={`${wrap} grid gap-12 py-16 lg:grid-cols-2 lg:gap-20 lg:py-24`}><div><h2 className={h2}>Check it with your own numbers</h2><p className="mt-5 max-w-md text-lg leading-8 text-[#ccd6e8]">We do not know how many people come back in your shop. So you set it, and we only do the sum.</p><div className="mt-10 grid gap-8 [--color-foreground:#fff] [--color-muted-foreground:#ccd6e8] [--color-primary:#7ea6ff] [--muted:#33415c] [--primary:#7ea6ff]"><Slider label="Baskets left behind each month" min={50} max={3000} step={50} value={carts} onChange={setCarts} showValue size="lg" /><Slider label="An order in your shop" min={10} max={200} step={5} value={order} onChange={setOrder} showValue formatValue={euro} size="lg" /><Slider label="People who come back" min={1} max={20} step={1} value={back} onChange={setBack} showValue formatValue={(value) => `${value} in 100`} size="lg" /></div></div>
      <dl aria-live="polite" className="flex flex-col justify-end gap-3">{[["Orders you get back", orders, Math.round, "bg-[#1b2740]", "text-7xl"], ["What Cartnote costs", cost, euro, "bg-[#1b2740]", "text-7xl"], [orders * order >= cost ? "Left for you each month" : "Missing each month", orders * order - cost, euro, orders * order >= cost ? "bg-[#1d4fd8]" : "bg-[#a3231b]", "text-7xl sm:text-9xl"]].map(([label, value, format, colour, size]) => <div key={label} className={`flex flex-col-reverse justify-end rounded-2xl p-6 transition-colors duration-500 ${colour}`}><dt className="mt-2 text-lg">{label}</dt><dd className={`font-light leading-none tracking-[-0.07em] ${size}`}><Num value={value} format={format} /></dd></div>)}</dl></div></div></section>
  );
}

export default function TextCommerce() {
  return (
    <Site font={font} offset="6rem" light={["#1d4fd8", "#ffffff", "#e9eff8", "#0d1524", "#4a5870", "#d8e1ef", "#ffffff", "#bccadf"]} dark={["#3f6be5", "#ffffff", "#080d17", "#f2f6fd", "#b3c0d6", "#24314a", "#131c2d", "#3a4963", "#8db0ff"]}>
      <header className="fixed inset-x-0 top-3 z-40 px-3"><div className={`mx-auto flex max-w-[77rem] items-center justify-between gap-3 text-white`}><div className="flex items-center gap-2"><a href="#top" className={`rounded-lg ${white}`}><Logo className="bg-white text-[#1d4fd8]" /></a><nav aria-label="Main" className="hidden rounded-xl border border-white/20 bg-[#1b2740] p-1 lg:flex">{LINKS.map(([label, href]) => <a key={href} href={href} className={`flex min-h-10 items-center rounded-lg px-4 text-[0.95rem] transition-colors hover:bg-white/15 ${white}`}>{label}</a>)}</nav></div>
        <div className="flex gap-2"><a href="#contact" className={`flex min-h-12 items-center rounded-xl border border-white/60 bg-[#0d1524] px-5 font-medium ${press} ${white}`}>Get started</a><Pop label="Menu" side="right" size="100vw" button="grid size-12 place-items-center rounded-xl border border-white/20 bg-[#1b2740] text-white lg:hidden" icon={<MenuIcon size={20} aria-hidden="true" />} panel={night}>{(go, close) => <div className="flex min-h-full flex-col p-4"><div className="flex items-center justify-between"><Logo className="bg-white text-[#1d4fd8]" /><button type="button" aria-label="Close menu" onClick={close} className={`grid size-12 cursor-pointer place-items-center rounded-xl bg-[#1b2740] ${white}`}><X size={20} aria-hidden="true" /></button></div><p className="mt-auto w-fit rounded-[1.5rem] rounded-bl-md bg-[#1b2740] px-5 py-3.5 text-lg">What would you like to see?</p><nav aria-label="Menu" className="mt-3 grid justify-items-end gap-2">{LINKS.map(([label, href], order) => <motion.a key={href} href={href} onClick={go} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...SPRING, delay: 0.12 + order * 0.06 }} className={`origin-bottom-right rounded-[1.5rem] rounded-br-md bg-[#1d4fd8] px-5 py-3.5 text-xl font-medium ${white}`}>{label}</motion.a>)}</nav></div>}</Pop></div></div></header>
      <main>
        <Hero />
        <Moments />
        <Numbers />
        <section id="setup" className={`${wrap} py-20 lg:py-28`}><h2 className={`${h2} max-w-3xl`}>Ready this afternoon</h2><ol className="mt-12 grid gap-3 lg:grid-cols-3">{SETUP.map(([title, text, photo, alt], order) => <Reveal as="li" key={title} order={order} className="flex flex-col overflow-hidden rounded-2xl bg-card"><Photo name={photo} alt={alt} className="h-72" /><div className="p-6 sm:p-7"><h3 className="text-2xl font-medium tracking-[-0.04em]">{order + 1}. {title}</h3><p className="mt-3 text-lg leading-7 text-secondary">{text}</p></div></Reveal>)}</ol></section>
        <section id="price" className={`${wrap} pb-20 lg:pb-28`}><div className="grid overflow-hidden rounded-3xl bg-primary text-primary-foreground lg:grid-cols-[1.3fr_1fr]"><div className="p-6 sm:p-12"><h2 className={h2}>One price, and you can count it</h2><p className="mt-10 text-8xl font-light leading-none tracking-[-0.08em] sm:text-9xl">29</p><p className="mt-3 text-xl">euros a month, plus 6 cents for each message</p><ul className="mt-9 grid gap-3 text-lg sm:grid-cols-2">{["All four moments", "Your own phone number", "Take over any talk", "Cancel any day"].map((item) => <li key={item} className="flex items-center gap-3"><Check size={20} aria-hidden="true" />{item}</li>)}</ul></div><div className="relative min-h-80"><Photo name="text-owner" tall alt="A smiling shop owner behind a large parcel" className="absolute inset-0" /></div></div></section>
        <section id="questions" className={`${wrap} pb-20 lg:pb-28`}><h2 className={`${h2} mb-10 text-center`}>Ask before you text</h2><Faq items={FAQ} className="mx-auto max-w-4xl" item="rounded-2xl bg-card" /></section>
        <section id="contact" className="px-3 pb-3"><div className={`rounded-3xl ${night}`}><div className={`${wrap} grid gap-10 py-16 lg:grid-cols-2 lg:gap-20 lg:py-24`}><div className="flex flex-col justify-between gap-10"><h2 className={h2}>Start with one hundred free messages</h2><p className="flex w-fit items-center gap-3 rounded-[1.5rem] rounded-bl-md bg-[#1d4fd8] px-5 py-4 text-lg"><MessageCircle size={20} aria-hidden="true" />No card needed</p></div><div className="rounded-2xl bg-card p-6 text-foreground sm:p-9"><Ask button="Start free" done="Your account is on its way to your inbox." text="What do you sell?" /></div></div></div></section>
      </main>
      <footer className={`${wrap} py-14`}><ul className="grid gap-3"><li className="w-fit max-w-[90%] rounded-[1.75rem] rounded-bl-md bg-card px-6 py-5 text-xl sm:text-3xl sm:tracking-[-0.04em]">Is there a person behind this?</li><li className="ml-auto w-fit max-w-[90%] rounded-[1.75rem] rounded-br-md bg-primary px-6 py-5 text-xl text-primary-foreground sm:text-3xl sm:tracking-[-0.04em]">Four of us, in Ghent. <a href="mailto:hello@cartnote.example" className="break-all underline underline-offset-4">hello@cartnote.example</a></li></ul><div className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-border pt-8"><Logo className="bg-primary text-primary-foreground" /><nav aria-label="Footer" className="flex flex-wrap gap-x-6">{LINKS.map(([label, href]) => <a key={href} href={href} className={`flex min-h-11 items-center underline-offset-4 hover:underline ${focus}`}>{label}</a>)}</nav><p className="text-sm text-secondary">A sample product with sample prices.</p></div></footer>
    </Site>
  );
}
