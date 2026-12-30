"use client";

import { useState } from "react";
import { Inter_Tight } from "next/font/google";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Check, Menu as MenuIcon, ShoppingBag, X } from "lucide-react";
import { EASE, Faq, focus, Num, Photo, Picks, press, Reveal, Site, SPRING, Swap, wrap } from "./siteKit";
import { Count, Pop, useBag } from "./sheetKit";

const font = Inter_Tight({ subsets: ["latin"], display: "swap", preload: false });
const LINKS = [["Capsules", "#shop"], ["Find yours", "#finder"], ["What is inside", "#inside"], ["How we make them", "#made"], ["Questions", "#questions"]];
const h2 = "text-balance text-4xl font-medium leading-[1] tracking-[-0.065em] sm:text-7xl";
const white = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white";

// Price, capsules, photo, alt, one line, [ingredient, amount, where it comes from].
const JARS = {
  "Spirulina": [19, 60, "leaf-ginkgo", "Three white bowls with green powder and capsules, and a ginkgo leaf", "One green alga, dried slowly, nothing added.", [["Spirulina", "500 mg", "Ponds near Montpellier, France"], ["Shell", "95 mg", "Plant fibre from pine"]]],
  "Turmeric and pepper": [22, 60, "leaf-duo", "A capsule and small heaps of yellow and orange powder on green", "The orange root with a little black pepper.", [["Turmeric root", "420 mg", "Two farms in Kerala, India"], ["Black pepper", "5 mg", "The same two farms"], ["Shell", "95 mg", "Plant fibre from pine"]]],
  "Ginger root": [17, 60, "leaf-marble", "Capsules and light powder on marble beside green leaves", "Dried ginger, ground the week we fill it.", [["Ginger root", "450 mg", "A farm outside Cusco, Peru"], ["Shell", "95 mg", "Plant fibre from pine"]]],
  "Daily greens": [29, 90, "leaf-mix", "Capsules, herbs and ginkgo leaves on a green table", "Four plants for people who forget the salad.", [["Nettle leaf", "160 mg", "Wild, from the Black Forest"], ["Spirulina", "150 mg", "Ponds near Montpellier, France"], ["Parsley", "100 mg", "A farm near Bologna, Italy"], ["Mint", "40 mg", "The same farm"], ["Shell", "95 mg", "Plant fibre from pine"]]],
};
const NAMES = Object.keys(JARS);
// Question, answers with the jar each one points to.
const QUIZ = [["What is missing on your plate?", [["Anything green", "Daily greens"], ["Spices", "Turmeric and pepper"], ["Sea plants", "Spirulina"]]], ["How many things do you want in one capsule?", [["Exactly one", "Spirulina"], ["Two is fine", "Turmeric and pepper"], ["The more the better", "Daily greens"]]], ["Which smell do you like?", [["Ginger tea", "Ginger root"], ["Cut grass", "Daily greens"], ["Curry", "Turmeric and pepper"]]]];
const MADE = [["Dry", "leaf-moss", "Bright green moss in the morning light", "Plants dry at 38 degrees for three days. It is slow, and they stay green."], ["Fill", "leaf-press", "Green powder being spread over a tray of capsules", "Filled by hand in trays of one hundred, on Tuesdays and Thursdays."], ["Weigh", "leaf-powders", "Three capsules above their powders on a green table", "Every tray is weighed. If one is wrong, we open all one hundred."]];
const FAQ = [["Will this cure something?", "No. It is food in a capsule, not medicine. If you are ill, please see a doctor."], ["Can I take it with my medicine?", "Ask your doctor or pharmacist first, also if you are pregnant or breastfeeding."], ["Is it vegan?", "Everything, including the shell."], ["How long does a jar last?", "One capsule a day, so sixty or ninety days. An open jar stays good for a year."], ["Can I pause a subscription?", "Yes, or skip one jar, or stop. One click each, no phone call."]];

const money = (value) => value.toLocaleString("en-IE", { style: "currency", currency: "EUR" });
const cost = (name, often) => JARS[name][0] * (often ? 0.85 : 1);

function BagButton({ bag, often }) {
  const [sent, setSent] = useState(false);
  return (
    <Pop label={`Bag, ${bag.count} ${bag.count === 1 ? "jar" : "jars"}`} side="right" size="min(100vw, 27rem)" button="relative grid size-12 place-items-center" icon={<><ShoppingBag size={21} strokeWidth={1.7} aria-hidden="true" />{bag.count > 0 && <motion.span key={bag.count} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={SPRING} aria-hidden="true" className="absolute right-0 top-0 grid size-6 place-items-center rounded-full bg-white text-xs font-bold text-black">{bag.count}</motion.span>}</>}>{(go, close) => <div className="flex min-h-full flex-col p-6"><div className="flex items-center justify-between"><p className="text-4xl font-medium tracking-[-0.06em]">Your bag</p><button type="button" aria-label="Close" onClick={close} className={`grid size-12 cursor-pointer place-items-center bg-muted ${focus}`}><X size={20} aria-hidden="true" /></button></div>
      <ul className="mt-6 flex-1 border-t border-border">{bag.lines.map(([name, amount]) => <li key={name} className="flex items-center gap-4 border-b border-border py-4"><img src={`/gallery/photos/${JARS[name][2]}.webp`} alt="" className="size-20 object-cover" /><div className="flex-1"><p className="text-lg font-semibold leading-5">{name}</p><Count label={name} value={amount} onChange={(next) => bag.set(name, next)} className="mt-1" button="bg-muted" /></div></li>)}</ul>
      {bag.count ? <div className="pt-6"><p className="flex justify-between text-3xl font-medium tracking-[-0.05em]"><span>{often ? "Every two months" : "Total"}</span><Num value={bag.total} format={money} /></p><button type="button" onClick={() => setSent(true)} className={`mt-5 min-h-16 w-full cursor-pointer bg-foreground text-lg font-semibold text-background ${press} ${focus}`}>{sent ? "Connect your checkout here" : "Check out"}</button></div> : <a href="#shop" onClick={go} className={`grid min-h-16 place-items-center bg-foreground text-lg font-semibold text-background ${focus}`}>See the capsules</a>}</div>}</Pop>
  );
}

function Shop({ bag, often, setOften }) {
  return (
    <section id="shop" className={`${wrap} py-20 lg:py-28`}><div className="flex flex-wrap items-end justify-between gap-6"><h2 className={h2}>Four jars, that is all</h2><Picks label="How often" value={often} onChange={setOften} options={[[false, "Buy once"], [true, "Subscribe, 15 percent off"]]} chip="min-h-12 px-5 font-semibold" on="bg-foreground text-background" /></div>
      <ul className="mt-10 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{NAMES.map((name, order) => { const [, amount, photo, alt, text] = JARS[name]; const [, inBag = 0] = bag.lines.find(([key]) => key === name) ?? []; return <Reveal as="li" key={name} order={order} className="group flex flex-col bg-card"><Photo name={photo} alt={alt} className="h-72" /><div className="flex flex-1 flex-col p-5"><h3 className="text-2xl font-semibold tracking-[-0.05em]">{name}</h3><p className="mt-2 flex-1 text-lg leading-6 text-secondary">{text}</p><p className="mt-6 flex items-baseline justify-between"><span className="text-4xl font-medium tracking-[-0.06em]"><Num value={cost(name, often)} format={money} /></span><span className="text-secondary">{amount} capsules</span></p><div className="mt-4 min-h-13">{inBag ? <Count label={`${name} in your bag`} value={inBag} onChange={(next) => bag.set(name, next)} className="justify-between" button="size-13! bg-background" /> : <button type="button" onClick={() => bag.add(name)} aria-label={`Add ${name}`} className={`flex min-h-13 w-full cursor-pointer items-center justify-between bg-foreground px-5 text-lg font-semibold text-background ${press} ${focus}`}>Add<ArrowUpRight size={19} aria-hidden="true" /></button>}</div></div></Reveal>; })}</ul></section>
  );
}

function Finder({ bag, often }) {
  const [said, setSaid] = useState([]);
  const step = said.length;
  // The jar named most often wins. A tie goes to the answer given last.
  const votes = NAMES.map((name) => [name, said.filter((item) => item === name).length]);
  const top = Math.max(0, ...votes.map(([, amount]) => amount));
  const jar = [...said].reverse().find((name) => votes.find(([key]) => key === name)[1] === top);
  const done = step === QUIZ.length;
  return (
    <section id="finder" className="grid bg-[#0c1106] text-white lg:grid-cols-2"><div className="relative min-h-72 overflow-hidden lg:min-h-[44rem]"><Swap name={done ? JARS[jar][2] : "leaf-fern"} alt={done ? JARS[jar][3] : "Dark green fern leaves in a forest"} className="absolute! inset-0" /></div>
      <div className="flex min-h-[36rem] flex-col justify-between gap-10 p-5 sm:p-12 lg:p-16"><div aria-hidden="true" className="grid grid-cols-3 gap-2">{QUIZ.map(([question], order) => <span key={question} className="h-1 bg-white/25"><motion.span initial={false} animate={{ scaleX: step > order ? 1 : 0 }} transition={{ duration: 0.5, ease: EASE }} className="block h-full origin-left bg-[#c7e06a]" /></span>)}</div>
        <AnimatePresence mode="wait" initial={false}><motion.div key={step} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24, transition: { duration: 0.18 } }} transition={{ duration: 0.45, ease: EASE }}>{done ? <div role="status"><p className="text-xl">Your answers point to</p><h2 className={`${h2} mt-2`}>{jar}</h2><p className="mt-5 max-w-md text-xl leading-8">{JARS[jar][4]}</p><div className="mt-8 flex flex-wrap gap-2"><button type="button" onClick={() => bag.add(jar)} className={`min-h-14 cursor-pointer bg-[#c7e06a] px-6 text-lg font-semibold text-black ${press} ${white}`}>{bag.lines.some(([key]) => key === jar) ? "Add one more" : `Add for ${money(cost(jar, often))}`}</button><button type="button" onClick={() => setSaid([])} className={`min-h-14 cursor-pointer border border-white/60 px-6 text-lg font-semibold ${press} ${white}`}>Start again</button></div></div> : <><h2 className={h2}>{QUIZ[step][0]}</h2><div className="mt-10 border-t border-white/40">{QUIZ[step][1].map(([label, points]) => <button key={label} type="button" onClick={() => setSaid([...said, points])} className={`group flex min-h-18 w-full cursor-pointer items-center justify-between border-b border-white/40 text-left text-2xl tracking-[-0.04em] transition-[padding] duration-500 hover:pl-4 ${white}`}>{label}<ArrowUpRight size={24} aria-hidden="true" className="transition-transform duration-500 group-hover:rotate-45" /></button>)}</div></>}</motion.div></AnimatePresence>
        <p className="text-white/85">Three questions about taste. This is not health advice.</p></div></section>
  );
}

function Inside() {
  const [name, setName] = useState("Daily greens");
  const parts = JARS[name][5];
  const weight = (part) => parseInt(part[1], 10);
  const most = Math.max(...parts.map(weight));
  return (
    <section id="inside" className={`${wrap} py-20 lg:py-28`}><div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20"><div><h2 className={h2}>Everything in one capsule</h2><Picks className="mt-9 flex-col items-start" label="Jar" value={name} onChange={setName} options={NAMES} chip="min-h-12 px-5 text-lg font-semibold" on="bg-foreground text-background" /></div>
      <ul className="border-t-2 border-foreground"><AnimatePresence mode="popLayout" initial={false}>{parts.map((part, order) => <motion.li layout key={name + part[0]} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={{ duration: 0.4, delay: order * 0.05, ease: EASE }} className="border-b border-border py-5"><div className="flex items-baseline justify-between gap-4"><span className="text-2xl font-semibold tracking-[-0.045em] sm:text-4xl">{part[0]}</span><span className="text-2xl tabular-nums tracking-[-0.045em] sm:text-4xl">{part[1]}</span></div><div aria-hidden="true" className="mt-3 h-2 bg-muted"><motion.div initial={{ scaleX: 0 }} animate={{ scaleX: weight(part) / most }} transition={{ duration: 0.7, delay: 0.1 + order * 0.05, ease: EASE }} className="h-full origin-left bg-primary" /></div><p className="mt-2 text-lg text-secondary">{part[2]}</p></motion.li>)}</AnimatePresence></ul></div></section>
  );
}

export default function Supplements() {
  const [often, setOften] = useState(false);
  const bag = useBag((name) => cost(name, often));
  const link = `flex min-h-11 items-center underline-offset-8 hover:underline ${white}`;
  return (
    <Site font={font} offset="0rem" light={["#48660c", "#ffffff", "#edeee8", "#10150a", "#51573f", "#dcdfd0", "#fbfbf8", "#c3c7b3"]} dark={["#597e0f", "#ffffff", "#0c1106", "#f2f4ea", "#b9c0a5", "#293018", "#171d0d", "#434b2e", "#c7e06a"]}>
      <main>
        <section className="flex min-h-[min(100svh,60rem)] flex-col"><div className="relative flex min-h-[34rem] flex-1 flex-col overflow-hidden bg-[#4d6d50] text-white"><motion.img initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 2, ease: EASE }} src="/gallery/photos/leaf-hero.webp" alt="A capsule beside a small heap of powder on a green table" width={1800} height={1200} fetchPriority="high" className="absolute inset-0 size-full origin-right object-cover object-[88%_70%]" /><div aria-hidden="true" className="absolute inset-0 bg-linear-to-r from-[#24421f]/75 via-[#24421f]/40 to-transparent" />
          <header className="relative z-10"><div className={`${wrap} grid h-20 grid-cols-[1fr_auto] items-center lg:grid-cols-[1fr_auto_1fr]`}><a href="#top" className={`w-fit text-2xl font-semibold tracking-[-0.06em] ${white}`}>Leafwell</a><nav aria-label="Main" className="hidden gap-8 text-lg font-medium lg:flex">{LINKS.slice(0, 4).map(([label, href]) => <a key={href} href={href} className={link}>{label}</a>)}</nav><div className="flex justify-end text-white"><BagButton bag={bag} often={often} /><Pop label="Menu" side="top" size="100dvh" button="grid size-12 place-items-center lg:hidden" icon={<MenuIcon size={23} strokeWidth={1.7} aria-hidden="true" />} panel="bg-[#c7e06a] text-black">{(go, close) => <div className="flex min-h-full flex-col justify-between p-4"><div className="flex h-12 items-center justify-between"><p className="text-2xl font-semibold tracking-[-0.06em]">Leafwell</p><button type="button" aria-label="Close menu" onClick={close} className="grid size-12 cursor-pointer place-items-center bg-black text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black"><X size={20} aria-hidden="true" /></button></div><nav aria-label="Menu">{LINKS.map(([label, href]) => <a key={href} href={href} onClick={go} className="block border-t border-black/40 py-3 text-[2.6rem] font-medium leading-none tracking-[-0.065em] focus-visible:outline-3 focus-visible:outline-black">{label}</a>)}</nav></div>}</Pop></div></div></header>
          <div className={`${wrap} relative flex flex-1 flex-col justify-between gap-9 py-10 sm:justify-center`}><h1 className="max-w-[7em] text-balance text-[clamp(3.6rem,10vw,9.6rem)] font-medium leading-[0.86] tracking-[-0.08em]">Plant capsules with nothing else in them</h1><a href="#shop" className={`inline-flex min-h-16 w-fit items-center gap-8 bg-black px-7 text-xl font-medium ${press} ${white}`}>See the four jars<ArrowUpRight size={22} aria-hidden="true" /></a></div></div>
          <div className="grid lg:grid-cols-[1.3fr_1fr_1fr]"><a href="#finder" className={`group relative flex min-h-36 items-center justify-between gap-4 overflow-hidden bg-card p-6 ${focus}`}><span className="text-3xl font-medium leading-8 tracking-[-0.055em]">Not sure which one?<span className="mt-3 block text-lg tracking-normal underline underline-offset-4">Answer three questions</span></span><img src="/gallery/photos/leaf-bowls.webp" alt="" className="h-24 w-32 object-cover transition-transform duration-500 group-hover:scale-105" /></a><a href="#inside" className={`flex min-h-28 items-center gap-4 bg-muted p-6 text-lg leading-6 ${focus}`}><span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-foreground text-background"><Check size={20} /></span>Every ingredient, its weight and its farm</a><a href="#made" className={`flex min-h-28 items-center gap-5 bg-black p-6 text-lg leading-6 text-white ${white}`}><b className="text-5xl font-medium tracking-[-0.07em]">100</b>capsules in one tray, filled by hand</a></div></section>
        <Shop bag={bag} often={often} setOften={setOften} />
        <Finder bag={bag} often={often} />
        <Inside />
        <section id="made" className="bg-card"><div className={`${wrap} py-20 lg:py-28`}><h2 className={h2}>Dry, fill, weigh</h2><ol className="mt-12 space-y-2">{MADE.map(([title, photo, alt, text], order) => <Reveal as="li" key={title} className="grid items-stretch bg-background sm:grid-cols-[1fr_1.2fr]"><Photo name={photo} alt={alt} className={`h-64 sm:h-80 ${order % 2 ? "sm:order-2" : ""}`} /><div className="flex flex-col justify-between gap-8 p-6 sm:p-10"><h3 className="text-6xl font-medium leading-none tracking-[-0.075em] sm:text-8xl">{title}</h3><p className="max-w-md text-xl leading-8 text-secondary">{text}</p></div></Reveal>)}</ol></div></section>
        <section id="questions" className={`${wrap} py-20 lg:py-28`}><div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20"><h2 className={h2}>Straight answers</h2><Faq items={FAQ} className="space-y-0! border-t-2 border-foreground" item="border-b border-border" mark="bg-muted" /></div></section>
      </main>
      <footer className="relative overflow-hidden bg-[#0c1106] text-white"><img src="/gallery/photos/leaf-fern.webp" alt="" loading="lazy" className="absolute inset-0 size-full object-cover opacity-40" /><div className={`${wrap} relative flex flex-col justify-between gap-24 py-10`}><nav aria-label="Footer" className="grid grid-cols-2 text-lg font-medium sm:grid-cols-5">{LINKS.map(([label, href]) => <a key={href} href={href} className={link}>{label}</a>)}</nav><p className="max-w-5xl text-balance text-5xl font-medium leading-[0.9] tracking-[-0.075em] sm:text-8xl">Eat your vegetables too.</p><div className="flex flex-wrap justify-between gap-5 border-t border-white/50 pt-6"><address className="not-italic">Mill Lane 6, Freiburg. <a href="mailto:hello@leafwell.example" className="underline underline-offset-4">hello@leafwell.example</a></address><p>A sample shop. Food supplements do not replace a varied diet.</p></div></div></footer>
    </Site>
  );
}
