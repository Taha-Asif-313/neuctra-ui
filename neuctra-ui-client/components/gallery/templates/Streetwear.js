"use client";

import { useRef, useState } from "react";
import { Anton, Archivo } from "next/font/google";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { Drawer, Slider } from "@neuctra/ui";
import { ArrowDown, Shuffle, X } from "lucide-react";
import { EASE, euro, Faq, focus, Num, Picks, press, Reveal, Site, Swap } from "./siteKit";
import { Count, Pop, useBag } from "./sheetKit";

const font = Archivo({ subsets: ["latin"], display: "swap", preload: false });
const loud = Anton({ subsets: ["latin"], weight: "400", display: "swap", preload: false });
const LINKS = [["Shop all", "#shop"], ["Mix a look", "#mix"], ["Your size", "#size"], ["Small runs", "#runs"], ["Questions", "#questions"]];
const h2 = `${loud.className} text-balance text-5xl leading-[1.05] sm:text-7xl`;
const lime = "bg-[#c9f73a] text-[#0a0b0c]";
const black = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0a0b0c]";

// Kind, price, photo, alt, spot, pieces left by size [S, M, L, XL], cloth, story.
const CLOTHES = {
  "Heavy black tee": ["Tops", 38, "wear-tee", "A man in a wide black tee and trousers walking under a blue sky", "object-[50%_35%]", [6, 9, 4, 2], "Cotton, 280 grams", "Boxy, short in the body, thick enough to keep its shape."],
  "Blue hoodie": ["Tops", 74, "wear-hoodie", "A man in a plain blue hoodie between concrete walls", "object-[50%_50%]", [0, 5, 7, 3], "Brushed cotton, 420 grams", "No logo, no print. The hood stands up by itself."],
  "Cream fleece": ["Tops", 89, "wear-fleece", "A man in a cream fleece top against a dark sky", "object-[55%_50%]", [2, 3, 0, 1], "Recycled fleece", "Warm like a blanket. Black cuffs, because cream gets dirty."],
  "Washed denim jacket": ["Jackets", 119, "wear-denim", "A man in a pale denim jacket under a bright cloudy sky", "object-[50%_45%]", [3, 4, 4, 0], "Denim, 13 ounces", "Washed three times so it is soft on the first day."],
  "Long sand coat": ["Jackets", 159, "wear-coat", "A man in a long sand coat, seen from below", "object-[50%_30%]", [1, 2, 2, 1], "Cotton with a wax finish", "Goes over a hoodie. Two pockets are deep enough for a book."],
  "Black cargos": ["Trousers", 84, "wear-cargo", "A man in black cargo trousers and a black tee", "object-[50%_60%]", [4, 8, 6, 5], "Ripstop cotton", "Six pockets, and the ankles close with a cord."],
  "Wide yellow trousers": ["Trousers", 92, "wear-wide", "A man in very wide yellow trousers on a concrete wall", "object-[70%_50%]", [2, 0, 3, 2], "Heavy twill", "Made to be seen from the other side of the street."],
  "Black dungarees": ["Trousers", 108, "wear-dungaree", "A man in black dungarees and a white tee", "object-[50%_45%]", [2, 2, 1, 1], "Cotton canvas", "Wear one strap or two. We are not your parents."],
  "Plain tote": ["Extras", 24, "wear-tote", "A man carrying a large plain tote bag", "object-[50%_55%]", [12], "Canvas, 400 grams", "Carries a record, a laptop and lunch at the same time."],
};
const NAMES = Object.keys(CLOTHES);
const SIZES = ["S", "M", "L", "XL"];
const KINDS = ["All", "Tops", "Jackets", "Trousers", "Extras"];
const TOPS = NAMES.filter((name) => ["Tops", "Jackets"].includes(CLOTHES[name][0]));
const BOTTOMS = NAMES.filter((name) => CLOTHES[name][0] === "Trousers");
const FAQ = [["Will it come back when it is sold out?", "The cut might, the colour will not. We never sew the same run twice."], ["Can I send it back?", "Thirty days, unworn, free in the box it came in."], ["How do the clothes fit?", "Wide. If you like it close, take one size down."], ["Where is it sewn?", "In Porto, by a workshop of eleven people. Their names are on the label inside."]];
const sizesOf = (name) => (CLOTHES[name][5].length > 1 ? SIZES : ["One size"]);
const firstSize = (name) => sizesOf(name)[CLOTHES[name][5].findIndex(Boolean)];

/** The words move with the page, so nothing runs while you read. */
function Band({ text, back = false }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], back ? ["-30%", "0%"] : ["0%", "-30%"]);
  return <div ref={ref} aria-hidden="true" className={`overflow-hidden border-y border-[#0a0b0c] ${lime}`}><motion.p style={{ x }} className={`${loud.className} w-max whitespace-nowrap py-2 text-xl uppercase sm:text-3xl`}>{Array(14).fill(text).join("  +++  ")}</motion.p></div>;
}

function Bag({ bag }) {
  const [sent, setSent] = useState(false);
  return (
    <Pop label={`Bag, ${bag.count} ${bag.count === 1 ? "piece" : "pieces"}`} size="min(100vw, 30rem)" button="h-full border-l border-foreground px-4 font-bold sm:px-6" icon={<>Bag ({bag.count})</>} panel="bg-background text-foreground">{(go, close) => <div className="flex min-h-full flex-col"><div className="flex h-16 items-stretch justify-between border-b border-foreground"><p className={`${loud.className} self-center px-5 text-3xl`}>Your bag</p><button type="button" aria-label="Close" onClick={close} className={`grid w-16 cursor-pointer place-items-center border-l border-foreground ${focus}`}><X size={22} aria-hidden="true" /></button></div>
      <ul className="flex-1">{bag.lines.map(([key, amount]) => { const [name, size] = key.split(" / "); return <li key={key} className="grid grid-cols-[7rem_1fr] border-b border-foreground"><img src={`/gallery/photos/${CLOTHES[name][2]}.webp`} alt="" className={`h-36 w-full object-cover ${CLOTHES[name][4]}`} /><div className="flex flex-col justify-between border-l border-foreground p-4"><p className="flex justify-between gap-3 font-bold leading-5"><span>{name}<span className="block font-normal text-secondary">{size}</span></span><span>{euro(amount * CLOTHES[name][1])}</span></p><Count label={key} value={amount} max={CLOTHES[name][5][Math.max(0, SIZES.indexOf(size))]} onChange={(next) => bag.set(key, next)} button="border border-foreground" /></div></li>; })}</ul>
      {bag.count ? <button type="button" onClick={() => setSent(true)} className={`${loud.className} flex min-h-24 cursor-pointer items-center justify-between border-t border-[#0a0b0c] px-5 text-3xl ${lime} ${focus}`}>{sent ? "Connect your checkout" : "Check out"}<Num value={bag.total} format={euro} /></button> : <a href="#shop" onClick={go} className={`${loud.className} grid min-h-24 place-items-center text-3xl ${lime} ${focus}`}>Nothing yet. Go shopping</a>}</div>}</Pop>
  );
}

function Shop({ bag }) {
  const [kind, setKind] = useState("All");
  const [open, setOpen] = useState("");
  const [size, setSize] = useState("");
  const list = NAMES.filter((name) => kind === "All" || CLOTHES[name][0] === kind);
  const item = CLOTHES[open];
  const show = (name) => { setOpen(name); setSize(firstSize(name)); };
  const key = `${open} / ${size}`;
  const inBag = bag.lines.find(([line]) => line === key)?.[1] ?? 0;
  const left = item ? item[5][Math.max(0, SIZES.indexOf(size))] : 0;
  return (
    <section id="shop"><div className="grid border-b border-foreground lg:grid-cols-[1fr_auto]"><h2 className={`${h2} px-4 py-8 sm:px-6`}>Everything we have right now</h2><div role="group" aria-label="Kind" className="grid grid-cols-5 border-foreground max-lg:border-t lg:border-l">{KINDS.map((label, order) => <button key={label} type="button" aria-pressed={kind === label} onClick={() => setKind(label)} className={`min-h-16 cursor-pointer px-1 text-sm font-bold transition-colors sm:px-6 sm:text-base ${focus} focus-visible:relative ${order ? "border-l border-foreground" : ""} ${kind === label ? "bg-foreground text-background" : "hover:bg-[#c9f73a] hover:text-[#0a0b0c]"}`}>{label}</button>)}</div></div>
      <ul className="grid grid-cols-2 gap-px bg-foreground lg:grid-cols-3"><AnimatePresence mode="popLayout" initial={false}>{list.map((name) => { const [, price, photo, alt, spot, stock] = CLOTHES[name]; const few = stock.reduce((sum, amount) => sum + amount, 0); return (
        <motion.li layout key={name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.4, ease: EASE }} className="bg-background"><button type="button" onClick={() => show(name)} className={`group flex size-full cursor-pointer flex-col text-left ${focus} focus-visible:relative focus-visible:z-10`}><span className="relative block aspect-[4/5] w-full overflow-hidden"><img src={`/gallery/photos/${photo}.webp`} alt={alt} loading="lazy" className={`absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transform-none ${spot}`} />{few < 8 && <span className={`absolute left-0 top-0 px-3 py-1.5 text-sm font-bold ${lime}`}>{few} left</span>}</span><span className="flex w-full flex-1 justify-between gap-3 border-t border-foreground p-3 transition-colors duration-300 group-hover:bg-[#c9f73a] group-hover:text-[#0a0b0c] max-sm:flex-col sm:p-5"><span className={`${loud.className} text-xl leading-6 sm:text-3xl sm:leading-9`}>{name}</span><span className="font-bold sm:pt-1.5 sm:text-lg">{euro(price)}</span></span></button></motion.li>
      ); })}</AnimatePresence>{list.length % 3 !== 0 && <motion.li layout key="note" className={`grid place-items-center p-6 text-center max-lg:hidden ${lime} ${list.length % 3 === 1 ? "lg:col-span-2" : ""}`}><p className={`${loud.className} max-w-md text-4xl leading-tight xl:text-5xl`}>When a run is gone, it is gone</p></motion.li>}{list.length % 2 !== 0 && <li key="small" className={`grid place-items-center p-4 text-center lg:hidden ${lime}`}><p className={`${loud.className} text-2xl leading-tight`}>When a run is gone, it is gone</p></li>}</ul>
      <Drawer isOpen={Boolean(open)} onClose={() => setOpen("")} position="right" size="min(100vw, 64rem)" ariaLabel={open || "Product"} panelClassName="overflow-y-auto border-0 bg-background text-foreground shadow-none">{item && <div className="grid min-h-full lg:grid-cols-2"><div className="grid place-items-center bg-[#bfe9fb] p-6 sm:p-12"><div className="w-full max-w-sm -rotate-2 bg-white p-3 pb-5 text-[#0a0b0c]"><p className="pb-3 text-sm font-bold">Loudhouse, run 14</p><img src={`/gallery/photos/${item[2]}.webp`} alt={item[3]} className={`aspect-[4/5] w-full object-cover ${item[4]}`} /></div></div>
        <div className="flex flex-col border-foreground lg:border-l"><div className="flex h-16 justify-between border-b border-foreground"><p className="self-center px-6 font-bold">{euro(item[1])}</p><button type="button" aria-label="Close" onClick={() => setOpen("")} className={`grid w-16 cursor-pointer place-items-center border-l border-foreground ${focus}`}><X size={22} aria-hidden="true" /></button></div><div className="flex flex-1 flex-col justify-between gap-8 p-6 sm:p-9"><div><p className={`${loud.className} text-5xl leading-[1.1] sm:text-6xl`}>{open}</p><p className="mt-5 text-lg leading-7">{item[7]}</p><p className="mt-2 text-secondary">{item[6]}</p></div>
          <div><div role="group" aria-label="Size" className="grid auto-cols-fr grid-flow-col border border-foreground">{sizesOf(open).map((label, order) => <button key={label} type="button" aria-pressed={size === label} disabled={!item[5][order]} onClick={() => setSize(label)} className={`min-h-16 cursor-pointer text-lg font-bold transition-colors disabled:cursor-not-allowed disabled:text-secondary disabled:line-through ${focus} focus-visible:relative ${order ? "border-l border-foreground" : ""} ${size === label ? "bg-foreground text-background" : ""}`}>{label}</button>)}</div><p aria-live="polite" className="mt-3 text-secondary">{left} left in {size}{inBag ? `, ${inBag} in your bag` : ""}</p><button type="button" disabled={inBag >= left} onClick={() => bag.add(key)} className={`${loud.className} mt-4 min-h-18 w-full cursor-pointer text-2xl disabled:cursor-not-allowed disabled:opacity-60 ${lime} ${press} ${focus}`}>{inBag >= left ? "That was the last one" : "Put it in the bag"}</button></div></div></div></div>}</Drawer></section>
  );
}

function Mix({ bag }) {
  const [look, setLook] = useState([1, 1]);
  const [done, setDone] = useState(false);
  const picks = [TOPS[look[0]], BOTTOMS[look[1]]];
  const move = (next) => { setLook(next); setDone(false); };
  const shuffle = () => move([(look[0] + 2) % TOPS.length, (look[1] + 1) % BOTTOMS.length]);
  const price = picks.reduce((sum, name) => sum + CLOTHES[name][1], 0);
  return (
    <section id="mix" className="border-b border-foreground bg-[#bfe9fb] text-[#0a0b0c]"><div className="grid lg:grid-cols-[1fr_1fr_1fr]"><div className="flex flex-col justify-between gap-10 p-4 py-12 sm:p-8 lg:py-16"><div><h2 className={h2}>Mix a look</h2><p className="mt-5 max-w-sm text-lg leading-7">Press a photo for the next piece, or let the page choose for you.</p></div><div><p className={`${loud.className} text-7xl`}><Num value={price} format={euro} /></p><div className="mt-5 grid gap-2"><button type="button" onClick={shuffle} className={`flex min-h-16 cursor-pointer items-center justify-between border border-[#0a0b0c] bg-white px-5 text-lg font-bold ${press} ${black}`}>Surprise me<Shuffle size={20} aria-hidden="true" /></button><button type="button" disabled={done} onClick={() => { picks.forEach((name) => bag.add(`${name} / ${firstSize(name)}`)); setDone(true); }} className={`min-h-16 cursor-pointer bg-[#0a0b0c] px-5 text-left text-lg font-bold text-white disabled:cursor-default ${press} ${black}`}>{done ? "Both are in your bag" : `Take both, ${picks.map(firstSize).join(" and ")}`}</button></div></div></div>
      {[[TOPS, 0], [BOTTOMS, 1]].map(([list, side]) => { const name = picks[side]; const next = look.map((at, order) => (order === side ? (at + 1) % list.length : at)); return <button key={side} type="button" aria-label={`${name}. Show the next one`} onClick={() => move(next)} className={`group relative flex min-h-[30rem] cursor-pointer flex-col border-[#0a0b0c] text-left max-lg:border-t lg:min-h-[42rem] lg:border-l ${black} focus-visible:z-10`}><span className="relative block w-full flex-1"><Swap name={CLOTHES[name][2]} alt={CLOTHES[name][3]} className="absolute! inset-0" /></span><span className={`flex w-full items-center justify-between gap-3 border-t border-[#0a0b0c] p-5 ${lime}`}><span aria-live="polite" className={`${loud.className} text-2xl sm:text-3xl`}>{name}</span><span className="tabular-nums font-bold">{look[side] + 1}/{list.length}</span></span></button>; })}</div></section>
  );
}

function Size() {
  const [tall, setTall] = useState(178);
  const [fit, setFit] = useState("Wide");
  const step = Math.min(3, Math.max(0, (tall < 168 ? 0 : tall < 179 ? 1 : tall < 189 ? 2 : 3) - (fit === "Close" ? 1 : 0)));
  return (
    <section id="size" className="grid border-b border-foreground lg:grid-cols-[1.3fr_1fr]"><div className="flex flex-col justify-between gap-12 p-4 py-12 sm:p-8 lg:py-16"><h2 className={h2}>Which size are you?</h2><div className="grid max-w-xl gap-8"><Slider label="How tall are you?" min={150} max={205} step={1} value={tall} onChange={setTall} showValue formatValue={(value) => `${value} cm`} size="lg" /><div><p className="mb-3 font-bold">How should it sit?</p><Picks label="Fit" value={fit} onChange={setFit} options={["Close", "Wide"]} chip="min-h-14 flex-1 border border-foreground text-lg font-bold" on="bg-foreground text-background" off="" /></div></div></div>
      <div aria-live="polite" className={`relative grid min-h-80 place-items-center overflow-hidden border-foreground max-lg:border-t lg:min-h-[34rem] lg:border-l ${lime}`}><AnimatePresence mode="popLayout" initial={false}><motion.p key={step} initial={{ y: "60%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-60%", opacity: 0 }} transition={{ duration: 0.4, ease: EASE }} className={`${loud.className} text-[16rem] leading-none sm:text-[24rem]`}>{SIZES[step]}</motion.p></AnimatePresence></div></section>
  );
}

export default function Streetwear() {
  const bag = useBag((key) => CLOTHES[key.split(" / ")[0]][1]);
  const cell = `flex items-center px-5 font-bold transition-colors hover:bg-[#c9f73a] hover:text-[#0a0b0c] ${focus}`;
  return (
    <Site font={font} offset="4rem" light={["#0a0b0c", "#ffffff", "#ffffff", "#0a0b0c", "#4c5157", "#e6eef2", "#ffffff", "#0a0b0c"]} dark={["#617d0a", "#ffffff", "#0a0b0c", "#f6fafb", "#b3babf", "#24282b", "#141618", "#7d868c", "#c9f73a"]}>
      <header className="sticky top-0 z-40 border-b border-foreground bg-background"><div className="mx-auto flex h-16 max-w-7xl items-stretch justify-between border-foreground min-[80rem]:border-x"><a href="#top" className={`${loud.className} flex items-center border-r border-foreground px-4 text-2xl sm:px-6 sm:text-3xl ${focus}`}>Loudhouse</a><nav aria-label="Main" className="hidden flex-1 justify-end lg:flex">{LINKS.map(([label, href]) => <a key={href} href={href} className={cell}>{label}</a>)}</nav><div className="flex"><Bag bag={bag} />
        <Pop label="Menu" side="top" size="100dvh" button={`px-4 font-bold lg:hidden ${lime}`} icon="Menu" panel="bg-background text-foreground">{(go, close) => <div className="flex min-h-full flex-col"><div className="flex h-16 items-stretch justify-between border-b border-foreground"><p className={`${loud.className} self-center px-4 text-2xl`}>Loudhouse</p><button type="button" onClick={close} className={`cursor-pointer px-5 font-bold ${lime} ${focus}`}>Close</button></div><nav aria-label="Menu" className="grid flex-1 auto-rows-fr">{LINKS.map(([label, href]) => <a key={href} href={href} onClick={go} className={`${loud.className} flex items-center border-b border-foreground px-4 text-6xl active:bg-[#c9f73a] active:text-[#0a0b0c] ${focus}`}>{label}</a>)}</nav></div>}</Pop></div></div></header>
      <main className="mx-auto max-w-7xl border-foreground min-[80rem]:border-x">
        <section className="relative flex h-[calc(100svh-4rem)] max-h-[52rem] min-h-[34rem] flex-col overflow-hidden bg-[#a9cbe0] text-[#0a0b0c]"><motion.img initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 1.8, ease: EASE }} src="/gallery/photos/wear-hero.webp" alt="Three men in bright puffer jackets under a clear blue sky" width={1800} height={1200} fetchPriority="high" className="absolute inset-0 size-full origin-bottom object-cover object-[50%_100%]" /><h1 className={`${loud.className} relative px-4 pt-7 text-center text-[clamp(3.6rem,11.6vw,10.5rem)] leading-[0.98] sm:pt-9`}>Streetwear sewn in small runs</h1><a href="#shop" className={`relative mt-auto flex min-h-16 items-center justify-between border-t border-[#0a0b0c] px-5 text-lg font-bold ${lime} ${black} focus-visible:-outline-offset-3`}>See what is left<ArrowDown size={22} aria-hidden="true" /></a></section>
        <Shop bag={bag} />
        <Band text="Run 14 is out" />
        <Mix bag={bag} />
        <Size />
        <section id="runs" className="grid border-b border-foreground lg:grid-cols-2"><div className="relative min-h-[28rem] lg:min-h-[40rem]"><img src="/gallery/photos/wear-pair.webp" alt="Two young men in cream and white hoodies" loading="lazy" className="absolute inset-0 size-full object-cover object-[50%_30%]" /></div><div className="flex flex-col justify-between gap-12 border-foreground p-4 py-12 max-lg:border-t sm:p-8 lg:border-l lg:py-16"><Reveal><h2 className={h2}>Eleven people sew all of it, so we never make much</h2></Reveal><dl className="grid grid-cols-3 border-y border-foreground">{[["80", "pieces at most"], ["11", "people"], ["0", "sales"]].map(([value, label], order) => <div key={label} className={`flex flex-col-reverse justify-end py-5 ${order ? "border-l border-foreground pl-4" : ""}`}><dt className="leading-5">{label}</dt><dd className={`${loud.className} text-5xl sm:text-7xl`}>{value}</dd></div>)}</dl><p className="max-w-lg text-lg leading-8 text-secondary">The workshop in Porto tells us how many they can make well. That number is the run. We do not store leftovers, and we do not burn any.</p></div></section>
        <section id="questions" className="grid lg:grid-cols-[1fr_1.6fr]"><h2 className={`${h2} p-4 pt-12 sm:p-8 lg:py-16`}>Ask loud</h2><Faq items={FAQ} className="space-y-0! border-foreground max-lg:border-t lg:border-l" item="border-b border-foreground last:border-b-0" mark={lime} /></section>
      </main>
      <Band text="Loudhouse" back />
      <footer className={`overflow-hidden ${lime}`}><div className="mx-auto grid max-w-7xl gap-8 px-4 pt-10 sm:grid-cols-3 sm:px-6"><nav aria-label="Footer" className="grid justify-items-start">{LINKS.map(([label, href]) => <a key={href} href={href} className={`flex min-h-9 items-center text-lg font-bold underline-offset-4 hover:underline ${black}`}>{label}</a>)}</nav><address className="text-lg font-bold not-italic leading-8">Rua Alta 40, Porto<br />Thursday to Sunday, 12 to 20<br /><a href="mailto:hey@loudhouse.example" className={`underline underline-offset-4 ${black}`}>hey@loudhouse.example</a></address><p className="sm:text-right">A sample shop with sample prices.</p></div><p aria-hidden="true" className={`${loud.className} -mb-[0.32em] mt-8 select-none whitespace-nowrap text-center text-[21vw] leading-none`}>Loudhouse</p></footer>
    </Site>
  );
}
