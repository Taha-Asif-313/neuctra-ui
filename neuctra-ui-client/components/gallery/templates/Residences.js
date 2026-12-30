"use client";

import { useState } from "react";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { motion } from "framer-motion";
import { ArrowRight, X } from "lucide-react";
import { Ask, EASE, Faq, focus, Num, Photo, Picks, press, Reveal, Site, Swap, wrap } from "./siteKit";
import { Pop } from "./sheetKit";

const font = Jost({ subsets: ["latin"], display: "swap", preload: false });
const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["500"], style: ["normal", "italic"], display: "swap", preload: false });
const caps = `${serif.className} font-medium uppercase tracking-[-0.035em]`;
const LINKS = [["The house", "#house"], ["Residences", "#floors"], ["Downstairs", "#shared"], ["Costs", "#costs"], ["Visit", "#visit"]];
const h2 = `${caps} text-balance text-5xl leading-[0.9] sm:text-7xl`;
const pill = `inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 font-medium ${press}`;
const onDark = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white";

// Floor from the top: rooms, square metres, terrace, price in thousands (0: sold), photo, alt, what is special.
const FLOORS = [["Ninth", 4, 312, 140, 3950, "lux-living", "A pale living room with long sofas and a stone table", "The whole floor, with a terrace on all four sides."], ["Eighth", 4, 268, 62, 2980, "lux-steps", "Floating wooden steps against a concrete wall", "Two levels, joined by one oak stair."], ["Seventh", 3, 214, 38, 2240, "lux-kitchen", "A black kitchen with a marble island", "The kitchen looks west. Dinner has the best light."], ["Sixth", 3, 214, 38, 0, "lux-bath", "A black marble bathroom with a round basin", "Sold in March to a family of five."], ["Fifth", 3, 196, 30, 1920, "lux-counter", "A dark kitchen wall with warm light under the cabinets", "Three bedrooms, each with its own bath."], ["Fourth", 2, 148, 22, 1390, "lux-shower", "A marble shower with a warm lit shelf", "The smallest one, and the quietest."], ["Third", 2, 148, 22, 0, "lux-kitchen", "A black kitchen with a marble island", "Sold before the walls were up."], ["Second", 3, 201, 46, 1780, "lux-living", "A pale living room with long sofas and a stone table", "Treetops in front of every window."], ["First", 3, 188, 90, 1840, "lux-counter", "A dark kitchen wall with warm light under the cabinets", "A garden terrace with its own gate."]];
const SHARED = [["Pool", "lux-pool", "A curved indoor pool with pale stone around it", "Eighteen metres, 28 degrees, open from six in the morning."], ["Gym", "lux-gym", "A gym with weights in front of tall windows", "Never more than nine neighbours. Usually it is only you."], ["Stair hall", "lux-steps", "Floating wooden steps against a concrete wall", "The lift is fast, but most people end up walking."]];
const COSTS = [["Service charge", "6.80 euros per square metre each month", "Front desk, pool, garden, lift and window cleaning."], ["Parking", "Two places with every home", "Both have a charger. A third place costs 48,000 euros."], ["Reservation", "20,000 euros", "Holds your floor for sixty days. You get it back if you change your mind."], ["Moving in", "September 2027", "If we are late, we pay your rent until the door opens."]];
const FAQ = [["Can we change the floor plan?", "Until the end of January. Walls without pipes are easy to move, and the architect does one round of changes for free."], ["Is there someone at the front desk?", "Day and night. They take parcels, water plants and know the vet."], ["Can I rent my home out?", "Yes, for a year or longer. Short holiday lets are not allowed in this house."], ["What happens to the garden?", "It belongs to all nine homes. A gardener comes on Tuesdays."]];
const money = (thousands) => `${(thousands / 1000).toFixed(2)} million euros`;

function Header() {
  return (
    <header className="absolute inset-x-0 top-0 z-30 text-white"><div className={wrap}><div className="flex h-20 items-center justify-between border-b border-white/50"><a href="#top" className={`${caps} text-2xl sm:text-3xl ${onDark}`}>Aldermoor</a><div className="flex items-center gap-3"><a href="#visit" className={`${pill} whitespace-nowrap bg-white text-[#0f1414] max-sm:px-4 ${onDark}`}>Book a visit</a>
      <Pop label="Menu" side="right" size="min(100vw, 52rem)" button="grid size-12 place-items-center text-white" icon={<span aria-hidden="true" className="grid gap-2"><span className="block h-px w-8 bg-current" /><span className="block h-px w-8 translate-x-2 bg-current" /></span>} panel="bg-[#101616] text-white">{(go, close) => <div className="grid min-h-full sm:grid-cols-[0.8fr_1fr]"><img src="/gallery/photos/lux-bath.webp" alt="" className="hidden size-full object-cover sm:block" /><div className="flex flex-col justify-between p-6 sm:p-10"><button type="button" aria-label="Close menu" onClick={close} className={`grid size-12 cursor-pointer place-items-center self-end ${onDark}`}><X size={26} strokeWidth={1.25} aria-hidden="true" /></button><nav aria-label="Menu">{LINKS.map(([label, href], order) => <motion.a key={href} href={href} onClick={go} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + order * 0.06, duration: 0.6, ease: EASE }} className={`${caps} block py-1.5 text-5xl transition-[letter-spacing,font-style] hover:italic ${onDark} sm:text-6xl`}>{label}</motion.a>)}</nav><a href="tel:+3510000000" className={`text-lg ${onDark}`}>000 000 0000</a></div></div>}</Pop></div></div></div></header>
  );
}

/** The house from the side. Each bar is a floor, as wide as the home is large. */
function Floors({ floor, setFloor }) {
  const [rooms, setRooms] = useState(0);
  const [name, beds, size, terrace, price, photo, alt, text] = FLOORS[floor];
  return (
    <section id="floors" className="bg-[#101616] text-white"><div className={`${wrap} py-20 lg:py-32`}><div className="flex flex-wrap items-end justify-between gap-8"><h2 className={h2}>Choose <em>a floor</em></h2><Picks label="Bedrooms" value={rooms} onChange={setRooms} options={[[0, "All homes"], [2, "2 bedrooms"], [3, "3 bedrooms"], [4, "4 bedrooms"]]} chip="min-h-11 rounded-full px-5" on="bg-white text-[#0f1414]" off="border border-white/40" /></div>
      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
        <div role="group" aria-label="Floors, from the top" className="flex flex-col gap-1.5">{FLOORS.map((item, order) => { const fits = !rooms || item[1] === rooms; const on = order === floor; return <button key={item[0]} type="button" aria-pressed={on} disabled={!fits} onClick={() => setFloor(order)} className={`flex min-h-13 flex-1 cursor-pointer items-center disabled:cursor-default ${onDark}`}><span style={{ width: `${(item[2] / 312) * 100}%` }} className={`flex h-full min-h-13 items-center justify-between gap-3 px-4 transition-colors duration-500 ${!fits ? "bg-white/5 text-white/45" : on ? "bg-white text-[#0f1414]" : "bg-white/15 hover:bg-white/30"}`}><span className={`${serif.className} text-2xl`}>{item[0]}</span><span className="text-sm max-sm:hidden">{item[4] ? `${item[2]} m²` : "Sold"}</span></span></button>; })}</div>
        <div><Swap name={photo} alt={alt} className="h-[24rem] sm:h-[32rem]" /><div aria-live="polite" className="mt-7 grid gap-6 sm:grid-cols-[1.2fr_1fr]"><div><h3 className={`${caps} text-4xl`}>{name} floor</h3><p className="mt-3 text-lg leading-7 text-white/85">{text}</p></div><dl className="grid grid-cols-3 gap-3 sm:text-right">{[["Bedrooms", beds], ["Inside m²", size], ["Outside m²", terrace]].map(([label, value]) => <div key={label} className="flex flex-col-reverse justify-end"><dt className="text-sm text-white/75">{label}</dt><dd className={`${serif.className} text-5xl leading-none [&_span]:lining-nums`}><Num value={value} /></dd></div>)}</dl></div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/30 pt-6"><p className="text-xl">{price ? money(price) : "This home is sold"}</p><a href="#visit" className={`${pill} bg-white text-[#0f1414] ${onDark}`}>{price ? "See this floor" : "Ask about others"}<ArrowRight size={18} aria-hidden="true" /></a></div></div>
      </div></div></section>
  );
}

function Shared() {
  const [at, setAt] = useState(0);
  const [, photo, alt, text] = SHARED[at];
  const next = SHARED[(at + 1) % 3];
  return (
    <section id="shared" className={`${wrap} py-20 lg:py-32`}><div className="grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:items-center lg:gap-20"><div><h2 className={h2}>Down<em>stairs</em></h2><div role="group" aria-label="Shared rooms" className="mt-10 border-t border-border">{SHARED.map(([name], order) => <button key={name} type="button" aria-pressed={order === at} onClick={() => setAt(order)} className={`flex w-full cursor-pointer items-center justify-between border-b border-border py-5 text-left text-2xl transition-[padding] duration-500 ${focus} ${order === at ? "pl-4" : "text-secondary hover:pl-2"}`}>{name}<ArrowRight size={20} aria-hidden="true" className={`transition-opacity ${order === at ? "" : "opacity-0"}`} /></button>)}</div><p aria-live="polite" className="mt-7 min-h-16 max-w-sm text-lg leading-7 text-secondary">{text}</p></div>
      <div className="relative pb-[22%] pl-[14%]"><Swap name={next[1]} alt="" className="aspect-[4/3]" /><Swap name={photo} alt={alt} className="absolute! bottom-0 left-0 aspect-square w-[58%]" /></div></div></section>
  );
}

export default function Residences() {
  const [floor, setFloor] = useState(0);
  const facts = [["9", "homes, one on each floor", ""], ["62", "percent of the plot is garden", "sm:mt-24"], ["18", "metres of pool, under the garden", "sm:mt-8"], ["24", "hours, somebody is at the desk", "sm:mt-36"]];
  return (
    <Site font={font} offset="0rem" light={["#1c2626", "#ffffff", "#f3f1ed", "#111717", "#5b5f5c", "#e4e0d9", "#ffffff", "#cbc6bd"]} dark={["#597979", "#ffffff", "#0b1010", "#f3f1ed", "#b2b5b1", "#1f2828", "#151c1c", "#384242", "#f3f1ed"]}>
      <Header />
      <main>
        <section className="relative flex h-svh max-h-[62rem] min-h-[38rem] items-end overflow-hidden bg-[#2a2320] text-white"><picture><source media="(max-width: 640px)" srcSet="/gallery/photos/lux-hero-phone.webp" /><motion.img initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 2.4, ease: EASE }} src="/gallery/photos/lux-hero.webp" alt="A deep brown sofa in a tall concrete living room" width={1600} height={2000} fetchPriority="high" className="absolute inset-0 size-full object-cover object-[50%_72%]" /></picture><div aria-hidden="true" className="absolute inset-0 bg-[#120e0c]/45" /><div className={`${wrap} relative pb-10 sm:pb-14`}><h1 className={`${caps} max-w-6xl text-balance text-[clamp(3.6rem,10.5vw,10.5rem)] leading-[0.8] tracking-[-0.055em]`}>Nine homes <em>on the harbour</em> in Porto</h1><div className="mt-9 flex flex-wrap gap-3"><a href="#floors" className={`${pill} bg-white text-[#0f1414] ${onDark}`}>See the floors</a><a href="#house" className={`${pill} border border-white ${onDark}`}>About the house</a></div></div></section>
        <section id="house" className={`${wrap} py-20 lg:py-32`}><div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-20"><Reveal><h2 className={h2}>One house, <em>nine front doors,</em> a garden in the middle</h2><p className="mt-8 max-w-lg text-xl leading-8 text-secondary">The old ice store stood empty for thirty years. We kept its concrete frame and gave every floor to one family.</p></Reveal><Reveal from="open"><Photo name="lux-steps" alt="Floating wooden steps against a concrete wall" className="aspect-[4/3]" /></Reveal></div>
          <dl className="mt-16 grid grid-cols-2 gap-8 sm:grid-cols-4">{facts.map(([value, label, down], order) => <Reveal key={label} order={order} className={`flex flex-col-reverse justify-end ${down}`}><dt className="mt-2 max-w-44 leading-6 text-secondary">{label}</dt><dd className={`${serif.className} text-8xl lining-nums leading-[0.8] tracking-[-0.04em] lg:text-9xl`}>{value}</dd></Reveal>)}</dl></section>
        <Floors floor={floor} setFloor={setFloor} />
        <Shared />
        <section id="costs" className="bg-card"><div className={`${wrap} py-20 lg:py-32`}><h2 className={h2}>What it <em>costs</em> to live here</h2><dl className="mt-12 border-t border-border">{COSTS.map(([label, value, text], order) => <Reveal key={label} order={order} className="grid gap-2 border-b border-border py-7 sm:grid-cols-[1fr_1.6fr_1.4fr] sm:gap-8"><dt className="text-lg text-secondary">{label}</dt><dd className={`${serif.className} text-3xl leading-8`}>{value}</dd><dd className="leading-7 text-secondary">{text}</dd></Reveal>)}</dl>
          <div className="mt-20 grid gap-10 lg:grid-cols-[1fr_1.6fr]"><h2 className={`${caps} text-5xl leading-[0.9]`}>Often <em>asked</em></h2><Faq items={FAQ} className="space-y-0!" item="border-t border-border" mark="" /></div></div></section>
        <section id="visit" className={`${wrap} py-20 lg:py-32`}><div className="grid gap-12 lg:grid-cols-2 lg:gap-20"><div className="relative min-h-96"><Photo name="lux-kitchen" tall alt="A black kitchen with a marble island" className="absolute inset-0" /></div><div><h2 className={h2}>Come and <em>see it</em></h2><p aria-live="polite" className="mb-8 mt-6 text-lg leading-7 text-secondary">You asked about the {FLOORS[floor][0].toLowerCase()} floor. We show it to one family at a time.</p><Ask button="Ask for a visit" done={`We call you this week about the ${FLOORS[floor][0].toLowerCase()} floor.`} text="When are you in Porto?" extra={<div className="sm:col-span-2"><p className="mb-2 font-medium">Floor</p><Picks label="Floor" value={floor} onChange={setFloor} options={FLOORS.map((item, order) => [order, item[0], item[4]]).filter((item) => item[2])} chip="min-h-11 rounded-full px-4" /></div>} /></div></div></section>
      </main>
      <footer className="overflow-hidden bg-[#101616] text-white"><div className={wrap}><div className="flex flex-wrap justify-between gap-8 border-b border-white/30 py-10"><address className="text-lg not-italic leading-7">Cais do Gelo 9, Porto<br /><a href="mailto:hello@aldermoor.example" className={`underline underline-offset-4 ${onDark}`}>hello@aldermoor.example</a></address><nav aria-label="Footer" className="flex flex-wrap gap-x-7">{LINKS.map(([label, href]) => <a key={href} href={href} className={`flex min-h-11 items-center text-lg underline-offset-4 hover:underline ${onDark}`}>{label}</a>)}</nav></div><p aria-hidden="true" className={`${caps} select-none py-6 text-center text-[14.8vw] leading-[0.8] tracking-[-0.06em] min-[80rem]:text-[12.4rem]`}>Aldermoor</p><p className="pb-8 text-sm text-white/75">A sample site. The house, the prices and the dates are made up.</p></div></footer>
    </Site>
  );
}
