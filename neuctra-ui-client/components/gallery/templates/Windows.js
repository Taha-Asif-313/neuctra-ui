"use client";

import { useState } from "react";
import { Geologica } from "next/font/google";
import { AnimatePresence, motion } from "framer-motion";
import { Slider } from "@neuctra/ui";
import { ArrowDown, ArrowLeft, ArrowRight, Menu as MenuIcon, X } from "lucide-react";
import { Ask, EASE, euro, Faq, focus, Num, Photo, Picks, press, Reveal, Site, Swap, wrap } from "./siteKit";
import { Pop } from "./sheetKit";

const font = Geologica({ subsets: ["latin"], display: "swap", preload: false });
const LINKS = [["Your window", "#build"], ["Homes", "#homes"], ["How it goes", "#steps"], ["Questions", "#questions"]];
const h2 = "text-balance text-4xl font-medium leading-[1.05] tracking-[-0.045em] sm:text-6xl";

// Price per square metre, smallest and largest size in cm, and how wide one pane may get.
const KINDS = { Window: [390, [60, 240], [60, 180], 95], "Sliding door": [620, [180, 480], [200, 260], 160], "Front door": [980, [90, 180], [200, 250], 110], "Glass wall": [540, [160, 480], [200, 280], 85] };
const FRAMES = [["Black", "#17181a"], ["Bronze", "#5b4636"], ["White", "#f5f5f2"], ["Sage", "#7c8a76"]];
const GLASS = { Double: [1, "1.1", "Enough for most homes"], Triple: [1.22, "0.7", "For north walls and cold valleys"], Quiet: [1.35, "0.9", "For a street with a tram"] };
const HOMES = [["The black house", "win-cube", "A dark wooden house with large corner windows", "Fourteen windows, no two the same size. The corner has no post, only glass."], ["Field barn", "win-barn", "A black barn house in a green field", "Sliding doors 3.6 metres wide, so the kitchen opens to the grass."], ["Stair hall", "win-stairs", "A bright stair hall with a tall grid of windows", "A six metre wall of glass, carried up the stairs in nine parts."], ["Balcony row", "win-balcony", "A white house with wooden window frames and a glass balcony", "Bronze frames that took the salt air for eleven years already."], ["The bay", "win-bay", "A sunlit room with three tall arched windows", "Three arches measured from the old ones, down to the millimetre."]];
const STEPS = [["We measure", "Week 1", "One person, one laser, about an hour. You get a fixed price the next day.", "win-look", "A man in overalls looking up at a tall window"], ["We build", "Weeks 2 to 6", "Your frame is cut, welded and glazed in our own hall. You can come and see it.", "win-entry", "The black glazed entrance of a white house"], ["We fit", "One day", "Old window out at eight, new one in by four. We take the old glass and the dust with us.", "win-fit", "A man fixing a window frame with a drill"]];
const FAQ = [["How long does it take?", "Six weeks from the day we measure. A glass wall can take eight."], ["Is the price you show the real one?", "It is close. The final price comes after we measure, and it does not change after that."], ["Do you take out the old windows?", "Yes, and it is in the price. So is closing the gap around the new frame."], ["How long do they last?", "The frame is guaranteed for fifteen years, the glass for ten."], ["Do you work in old protected houses?", "Often. We bring drawings to the office that decides, and we wait for the answer with you."]];

const Pair = ({ href, children }) => <a href={href} className={`group inline-flex items-center font-medium text-[#0b0b0c] ${press} rounded-full focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white`}><span className="grid min-h-13 place-items-center rounded-full bg-white px-6">{children}</span><span aria-hidden="true" className="grid size-13 place-items-center rounded-full bg-white transition-transform duration-500 group-hover:translate-x-1"><ArrowRight size={19} /></span></a>;
const Mark = ({ className = "" }) => <span aria-hidden="true" className={`grid size-11 grid-cols-2 gap-1 ${className}`}><span className="row-span-2 border-[5px] border-current" /><span className="border-[5px] border-current" /><span className="bg-current" /></span>;

function Hero() {
  return (
    <section className="p-2 sm:p-3"><div className="relative h-[calc(100svh-1rem)] max-h-[60rem] min-h-[38rem] overflow-hidden rounded-[1.5rem] bg-[#112251] text-white sm:h-[calc(100svh-1.5rem)]">
      <picture><source media="(max-width: 640px)" srcSet="/gallery/photos/win-hero-phone.webp" /><motion.img initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 1.8, ease: EASE }} src="/gallery/photos/win-hero.webp" alt="A long black house with many windows on a hill under a blue sky" width={1800} height={1200} fetchPriority="high" className="absolute inset-0 size-full object-cover object-[62%_100%]" /></picture><div aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-[#0e2a4a]/85 via-[#0e2a4a]/45 to-transparent" />
      <div className="relative flex h-full flex-col p-5 sm:p-9"><a href="#top" aria-label="Paneworks, to the top" className="w-fit focus-visible:outline-3 focus-visible:outline-white"><Mark /></a>
        <h1 className="mt-9 max-w-5xl text-balance text-[clamp(2.7rem,6.2vw,6.2rem)] font-medium leading-[1] tracking-[-0.05em] sm:mt-12">Windows and doors made to measure for your home</h1><div className="mt-8 flex flex-wrap gap-3"><Pair href="#build">Get a price</Pair><a href="#homes" className={`grid min-h-13 place-items-center rounded-full border border-white px-6 font-medium ${press} focus-visible:outline-3 focus-visible:outline-white`}>See homes</a></div></div>
      <a href="#build" aria-label="Go to the window builder" className={`absolute bottom-5 right-5 grid size-14 place-items-center rounded-full bg-white text-[#0b0b0c] sm:bottom-8 sm:right-8 ${press} focus-visible:outline-3 focus-visible:outline-white`}><ArrowDown size={20} aria-hidden="true" /></a>
    </div></section>
  );
}

/** The opening is drawn to scale: the wall is five metres wide and three metres high. */
function Build() {
  const [kind, setKind] = useState("Sliding door");
  const [size, setSize] = useState([320, 220]);
  const [frame, setFrame] = useState("Black");
  const [glass, setGlass] = useState("Triple");
  const [rate, wide, high, pane] = KINDS[kind];
  const fit = (value, [low, top]) => Math.min(top, Math.max(low, value));
  const [width, height] = [fit(size[0], wide), fit(size[1], high)];
  const panes = Math.max(1, Math.round(width / pane));
  const price = Math.round(((width * height) / 10000) * rate * GLASS[glass][0] + 280);
  const colour = Object.fromEntries(FRAMES)[frame];
  const metres = (value) => `${(value / 100).toFixed(2)} m`;
  return (
    <section id="build" className={`${wrap} py-20 lg:py-28`}><div className="flex flex-wrap items-end justify-between gap-6"><h2 className={`${h2} max-w-3xl`}>Set the size, read the price</h2><Picks label="What do you need?" value={kind} onChange={setKind} options={Object.keys(KINDS)} chip="min-h-12 rounded-full px-5 font-medium" /></div>
      <div className="mt-10 grid gap-3 lg:grid-cols-[1.7fr_1fr]">
        <div className="relative flex min-h-[22rem] flex-col justify-end overflow-hidden rounded-[1.5rem] bg-[#dcd8d1] sm:min-h-[34rem]"><div className="absolute inset-x-[4%] bottom-[14%] top-[8%] flex items-end justify-center"><motion.div initial={false} animate={{ width: `${width / 5}%`, height: `${height / 3}%`, marginBottom: high[0] < 200 ? "12%" : "0%" }} transition={{ type: "spring", stiffness: 200, damping: 28 }} style={{ backgroundColor: colour }} className="relative flex gap-[6px] p-[7px] transition-colors duration-500 sm:gap-2 sm:p-2.5">
            <span className="absolute -top-8 left-0 right-0 text-center font-medium tabular-nums text-[#0b0b0c]">{metres(width)}</span><span className="absolute -left-2 top-1/2 -translate-x-full -translate-y-1/2 bg-[#dcd8d1] px-1 font-medium tabular-nums text-[#0b0b0c] max-sm:left-3 max-sm:translate-x-0 max-sm:rounded-full max-sm:px-3 max-sm:py-1">{metres(height)}</span>
            {Array.from({ length: panes }, (_, order) => <span key={order} className="h-full flex-1" style={{ backgroundImage: "url(/gallery/photos/golf-path.webp)", backgroundSize: `${panes * 100}% auto`, backgroundPosition: `${panes > 1 ? (order / (panes - 1)) * 100 : 50}% 60%`, minHeight: "100%", backgroundRepeat: "no-repeat", ...(height > width ? { backgroundSize: "auto 100%" } : { backgroundSize: `${panes * 100 + 60}% 100%` }) }} />)}
          </motion.div></div><div aria-hidden="true" className="h-[14%] bg-[#a88b6a]" /></div>
        <div className="flex flex-col justify-between gap-8 rounded-[1.5rem] bg-card p-6 sm:p-8"><div className="grid gap-7"><Slider label="Width" min={wide[0]} max={wide[1]} step={5} value={width} onChange={(value) => setSize([value, height])} showValue formatValue={metres} size="lg" /><Slider label="Height" min={high[0]} max={high[1]} step={5} value={height} onChange={(value) => setSize([width, value])} showValue formatValue={metres} size="lg" />
            <div><p className="mb-3 font-medium">Frame: {frame}</p><div role="group" aria-label="Frame colour" className="flex gap-3">{FRAMES.map(([name, hex]) => <button key={name} type="button" aria-label={name} aria-pressed={frame === name} onClick={() => setFrame(name)} style={{ backgroundColor: hex }} className={`size-12 cursor-pointer rounded-full border border-border outline-offset-3 ${press} ${focus} ${frame === name ? "outline-3 outline-foreground" : ""}`} />)}</div></div>
            <div><p className="mb-3 font-medium">Glass</p><Picks label="Glass" value={glass} onChange={setGlass} options={Object.keys(GLASS)} chip="min-h-11 flex-1 rounded-full px-4 font-medium" off="bg-background" /><p aria-live="polite" className="mt-3 text-secondary">{GLASS[glass][2]}. Heat loss {GLASS[glass][1]}.</p></div></div>
          <div><p className="text-secondary">With fitting, about</p><p className="text-6xl font-medium tracking-[-0.06em]"><Num value={price} format={euro} /></p><a href="#contact" className={`mt-5 grid min-h-14 place-items-center rounded-full bg-primary font-medium text-primary-foreground ${press} ${focus}`}>Ask us to measure</a></div></div>
      </div></section>
  );
}

function Homes() {
  const [at, setAt] = useState(0);
  const [name, photo, alt, text] = HOMES[at];
  const move = (by) => setAt((at + by + HOMES.length) % HOMES.length);
  const arrow = `grid size-13 cursor-pointer place-items-center rounded-full border border-white/40 transition-colors hover:bg-white hover:text-[#0b0b0c] focus-visible:outline-3 focus-visible:outline-white`;
  return (
    <section id="homes" className="px-2 sm:px-3"><div className="rounded-[1.5rem] bg-[#38393b] py-16 text-white lg:py-24"><div className={wrap}><h2 className={`${h2} mx-auto max-w-4xl text-center`}>Homes we made <span className="text-[#b9bbbf]">windows and doors</span> for</h2>
      <div className="mt-12 grid gap-3 lg:grid-cols-[1.6fr_1fr]"><div className="relative overflow-hidden rounded-[1.25rem]"><Swap name={photo} alt={alt} className="h-[26rem] sm:h-[38rem]" /><div role="group" aria-label="Choose a home" className="absolute inset-x-0 bottom-4 flex justify-center gap-1.5 px-3 sm:gap-2">{HOMES.map(([label, small], order) => <button key={label} type="button" aria-label={label} aria-pressed={order === at} onClick={() => setAt(order)} className={`cursor-pointer overflow-hidden rounded-xl border-2 transition-[width,border-color] duration-500 focus-visible:outline-3 focus-visible:outline-white ${order === at ? "w-24 border-white sm:w-32" : "w-12 border-transparent sm:w-20"} h-16 sm:h-20`}><img src={`/gallery/photos/${small}.webp`} alt="" loading="lazy" className="size-full object-cover" /></button>)}</div></div>
        <div className="flex flex-col justify-between gap-10 rounded-[1.25rem] bg-[#4a4b4e] p-6 sm:p-9"><div className="flex items-center justify-between"><button type="button" aria-label="Previous home" onClick={() => move(-1)} className={arrow}><ArrowLeft size={19} aria-hidden="true" /></button><p className="tabular-nums">{`0${at + 1} / 0${HOMES.length}`}</p><button type="button" aria-label="Next home" onClick={() => move(1)} className={arrow}><ArrowRight size={19} aria-hidden="true" /></button></div><div aria-live="polite" className="min-h-52"><AnimatePresence mode="wait" initial={false}><motion.div key={at} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}><h3 className="text-4xl font-medium tracking-[-0.04em] sm:text-5xl">{name}</h3><p className="mt-5 text-lg leading-8">{text}</p></motion.div></AnimatePresence></div></div></div>
    </div></div></section>
  );
}

function Steps() {
  const [open, setOpen] = useState(0);
  return (
    <section id="steps" className={`${wrap} py-20 lg:py-28`}><Reveal><h2 className={h2}>From tape measure to fresh air</h2></Reveal><div className="mt-12 flex flex-col gap-3 lg:h-[34rem] lg:flex-row">{STEPS.map(([title, when, text, photo, alt], order) => { const on = open === order; return (
      <button key={title} type="button" aria-expanded={on} onClick={() => setOpen(order)} onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(order)} className={`relative min-h-0 cursor-pointer overflow-hidden rounded-[1.5rem] text-left text-white transition-[flex-grow,height] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${focus} ${on ? "h-[26rem] lg:h-auto lg:grow-[2.6]" : "h-24 lg:h-auto lg:grow"} lg:basis-0`}><img src={`/gallery/photos/${photo}.webp`} alt={alt} loading="lazy" className="absolute inset-0 size-full object-cover" /><span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-[#0b0b0c]/90 via-[#0b0b0c]/45 to-[#0b0b0c]/20" /><span className="absolute inset-x-6 bottom-6 block sm:inset-x-8 sm:bottom-8"><span className="block font-medium">{when}</span><span className="block text-3xl font-medium tracking-[-0.04em] lg:text-4xl">{title}</span><span className={`block max-w-md overflow-hidden text-lg leading-7 transition-[max-height,opacity,margin] duration-500 ${on ? "mt-3 max-h-40 opacity-100" : "max-h-0 opacity-0"}`}>{text}</span></span></button>
    ); })}</div></section>
  );
}

export default function Windows() {
  return (
    <Site font={font} offset="5.5rem" light={["#112251", "#ffffff", "#ffffff", "#0b0b0c", "#55585d", "#e5e6e8", "#f2f2f1", "#c9ccd1"]} dark={["#466dd8", "#ffffff", "#0d0e10", "#f5f5f4", "#b0b3b9", "#2b2d31", "#1a1b1e", "#3c3f45", "#b9c8ff"]}>
      <header className="sticky top-5 z-40 mr-5 flex h-0 justify-end sm:top-7 sm:mr-9"><div className="flex h-14 items-center gap-1 rounded-full border border-black/10 bg-white p-1.5 text-[#0b0b0c]"><nav aria-label="Main" className="hidden items-center lg:flex">{LINKS.map(([label, href]) => <a key={href} href={href} className="flex h-11 items-center rounded-full px-4 text-sm font-medium transition-colors hover:bg-[#ececeb] focus-visible:outline-3 focus-visible:outline-[#0b0b0c]">{label}</a>)}</nav>
        <Pop label="Menu" side="right" size="min(88vw, 22rem)" button="grid size-11 place-items-center rounded-full text-[#0b0b0c] lg:hidden" icon={<MenuIcon size={20} aria-hidden="true" />} panel="bg-[#38393b] text-white rounded-l-[1.5rem]">{(go, close) => <div className="flex min-h-full flex-col justify-between p-6"><div className="flex items-center justify-between"><Mark /><button type="button" aria-label="Close menu" onClick={close} className="grid size-12 cursor-pointer place-items-center rounded-full bg-white text-[#0b0b0c] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"><X size={20} aria-hidden="true" /></button></div><nav aria-label="Menu" className="grid">{LINKS.map(([label, href], order) => <a key={href} href={href} onClick={go} className="flex items-baseline gap-4 border-b border-white/25 py-5 text-2xl font-medium tracking-[-0.03em] focus-visible:outline-3 focus-visible:outline-white"><span className="text-sm tabular-nums text-white/75">{`0${order + 1}`}</span>{label}</a>)}</nav><a href="tel:+490000000" className="text-lg font-medium">000 000 0000</a></div>}</Pop>
        <a href="#contact" className={`grid h-11 place-items-center rounded-full bg-[#0b0b0c] px-5 text-sm font-medium text-white ${press} focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c]`}>Ask for a quote</a></div></header>
      <main>
        <Hero />
        <Build />
        <Homes />
        <Steps />
        <section id="questions" className={`${wrap} pb-20 lg:pb-28`}><div className="grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-20"><h2 className={`${h2} lg:sticky lg:top-28 lg:self-start`}>What people ask before they buy</h2><Faq items={FAQ} item="rounded-[1.25rem] bg-card" mark="bg-background" /></div></section>
        <section id="contact" className={`${wrap} pb-3`}><div className="grid gap-3 lg:grid-cols-2"><Photo name="win-door" alt="A grey entrance with a glass door between two green plants" className="min-h-72 rounded-[1.5rem]" /><div className="rounded-[1.5rem] bg-card p-6 sm:p-10"><h2 className={h2}>We come and measure</h2><p className="mb-8 mt-4 text-lg leading-7 text-secondary">Free, about an hour, and you get a fixed price the next day.</p><Ask button="Ask for a visit" done="We call you today to find an hour for the visit." text="How many windows, and where?" /></div></div></section>
      </main>
      <footer className="p-2 sm:p-3"><div className="overflow-hidden rounded-[1.5rem] bg-[#112251] text-white"><div className="grid gap-10 p-6 sm:grid-cols-2 sm:p-10 lg:grid-cols-4"><address className="text-lg not-italic leading-8">Hall 4, Glazier Way<br />Bremen<br /><a href="mailto:hello@paneworks.example" className="underline underline-offset-4">hello@paneworks.example</a></address><nav aria-label="Footer" className="grid content-start">{LINKS.map(([label, href]) => <a key={href} href={href} className="flex min-h-9 items-center text-lg underline-offset-4 hover:underline">{label}</a>)}</nav><p className="text-lg leading-8">Showroom<br />Monday to Friday, 8 to 17<br />Saturday, 9 to 13</p><p className="text-white/80 lg:text-right">A sample site with sample prices.</p></div><p aria-hidden="true" className="-mb-[0.2em] select-none whitespace-nowrap text-center text-[19.5vw] font-medium leading-[0.95] tracking-[-0.075em]">Paneworks</p></div></footer>
    </Site>
  );
}
