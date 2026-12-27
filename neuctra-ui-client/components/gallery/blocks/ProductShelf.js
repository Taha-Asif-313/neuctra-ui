"use client";

import { useEffect, useState } from "react";
import { Button, EmptyState, Select, Slider } from "@neuctra/ui";
import { Heart, Info, Minus, Plus, X } from "lucide-react";

const photo = (name) => `/gallery/photos/store-${name}.webp`;
const PRODUCTS = [
  { name: "Hush", kind: "Headphones", price: 249, line: "The quiet ones", photo: photo("hush"), specs: ["38 hours on one charge", "Shuts out engines and fans", "Pads you can replace"] },
  { name: "Fold", kind: "Headphones", price: 159, was: 189, line: "Folds into a coat pocket", photo: photo("fold"), specs: ["26 hours on one charge", "190 grams", "Cable in the box"] },
  { name: "Pebble", kind: "Earbuds", price: 89, line: "Small, soft, hard to lose", photo: photo("buds"), specs: ["7 hours, 30 with the case", "Three tip sizes", "Rain is fine, swimming is not"] },
  { name: "Slab", kind: "Phones", price: 699, line: "Five cameras, one big screen", photo: photo("slab"), specs: ["78 by 163 mm", "Two days of normal use", "Seven years of updates"] },
  { name: "Loop", kind: "Watches", price: 179, line: "Calls without your phone", photo: photo("loop"), specs: ["2 days on one charge", "Takes a SIM", "Pay from your wrist"] },
  { name: "Brick", kind: "Speakers", price: 79, line: "Throw it in a bag", photo: photo("brick"), specs: ["11 hours on one charge", "Floats, still plays", "Two of them make stereo"] },
  { name: "Daylight", kind: "Headphones", price: 129, line: "On-ear, very light", photo: photo("daylight"), specs: ["50 hours on one charge", "150 grams", "Two devices at once"] },
  { name: "Round Keys", kind: "Accessories", price: 89, line: "A quiet keyboard", photo: photo("keys"), specs: ["Three computers, one key each", "Six months on two AAs", "Soft click"] },
  { name: "Moon", kind: "Speakers", price: 349, line: "Fills the room, not the shelf", photo: photo("moon"), specs: ["Plugs into the wall", "Wi-Fi and Bluetooth", "Leans or hangs"] },
  { name: "Glass", kind: "Phones", price: 449, line: "Fits a normal hand", photo: photo("glass"), specs: ["71 by 147 mm", "A day and a half of use", "Clear case in the box"] },
  { name: "Flip", kind: "Earbuds", price: 119, line: "Quiet, but tiny", photo: photo("case"), specs: ["6 hours, 24 with the case", "Shuts out most noise", "Case charges without a wire"] },
  { name: "Miles", kind: "Watches", price: 249, line: "For people who go far", photo: photo("miles"), specs: ["9 days on one charge", "GPS and maps", "Strap clicks off"] },
  { name: "Desk Line", kind: "Headphones", price: 99, line: "Made for long calls", photo: photo("headset"), specs: ["20 hours on one charge", "Mic folds away to mute", "USB plug for the office"] },
  { name: "Slip", kind: "Accessories", price: 39, line: "A mouse, done right", photo: photo("mouse"), specs: ["A year on one AA", "Works on glass", "Left or right hand"] },
  { name: "Long Cable", kind: "Accessories", price: 15, line: "Two metres, will not fray", photo: photo("cable"), specs: ["USB-C at both ends", "Fast enough for a laptop", "Strap keeps it tidy"] },
  { name: "Player Two", kind: "Accessories", price: 45, line: "For the friend on the sofa", photo: photo("pad"), specs: ["Three-metre wire", "PC and most consoles", "No battery to die"] },
];
const KINDS = ["All", "Headphones", "Earbuds", "Phones", "Watches", "Speakers", "Accessories"];
const SORTS = [{ value: "ours", label: "Our order" }, { value: "low", label: "Lowest price" }, { value: "high", label: "Highest price" }];
const CSS = `
.shelf-card { animation: shelf-card .6s cubic-bezier(.2,.8,.2,1) both; animation-delay: calc(var(--i) * 35ms); }
@keyframes shelf-card { from { transform: translateY(1.75rem) scale(.95); } }
@media (prefers-reduced-motion: reduce) { .shelf-card { animation: none; } }`;
const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground";

export default function ProductShelf() {
  const [kind, setKind] = useState("All");
  const [text, setText] = useState("");
  const [max, setMax] = useState(700);
  const [sort, setSort] = useState("ours");
  const [saved, setSaved] = useState([]);
  const [added, setAdded] = useState({});
  const [facts, setFacts] = useState(null); // the card that shows its details

  // The sidebar and the category tiles pick a kind from outside.
  useEffect(() => {
    const show = ({ detail }) => { setKind(detail); setText(""); setMax(700); };
    const find = ({ detail }) => { setText(detail.trim().toLowerCase()); setKind("All"); };
    window.addEventListener("shop:show", show);
    window.addEventListener("shop:find", find);
    return () => { window.removeEventListener("shop:show", show); window.removeEventListener("shop:find", find); };
  }, []);

  const shown = PRODUCTS.filter((item) => (kind === "All" || item.kind === kind) && item.price <= max && `${item.name} ${item.kind} ${item.line}`.toLowerCase().includes(text));
  if (sort !== "ours") shown.sort((a, b) => (sort === "low" ? a.price - b.price : b.price - a.price));
  const pick = (value) => window.dispatchEvent(new CustomEvent("shop:show", { detail: value }));
  const add = ({ name, price, photo: src }) => {
    setAdded((all) => ({ ...all, [name]: (all[name] ?? 0) + 1 }));
    window.dispatchEvent(new CustomEvent("shop:add", { detail: { name, price, photo: src } }));
  };
  
  return (
    <section id="shop" className="@container scroll-mt-18 px-3 py-12 text-foreground sm:px-5 sm:py-16">
      <style>{CSS}</style>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 px-2">
        <h2 className="text-4xl font-semibold leading-none tracking-[-0.04em] sm:text-6xl">{kind === "All" ? "The whole shop" : kind}</h2>
        <p aria-live="polite" className="text-lg text-secondary">{shown.length} of {PRODUCTS.length} things{text && ` for “${text}”`}</p>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4 rounded-[2rem] bg-muted p-3 @6xl:pr-6">
        <div role="group" aria-label="Kind" className="flex max-w-full gap-1 overflow-x-auto [scrollbar-width:none]">
          {KINDS.map((value) => <button key={value} type="button" aria-pressed={kind === value} onClick={() => pick(value)} className={`h-11 shrink-0 cursor-pointer rounded-full px-5 font-medium transition-colors duration-300 focus-visible:-outline-offset-3 ${kind === value ? "bg-foreground text-background" : "hover:bg-background"} ${focus}`}>{value}</button>)}
        </div>
        <div className="flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-3 px-3 pb-2 @6xl:ml-auto @6xl:w-auto @6xl:pb-0 [--color-primary:var(--foreground)] [--primary:var(--foreground)]">
          <div className="min-w-32 flex-1 sm:max-w-64 @6xl:w-52"><Slider aria-label="Highest price" min={50} max={700} step={10} value={max} onChange={setMax} /><p className="mt-1 text-sm text-secondary">Up to ${max}</p></div>
          <Select label="Sort by" labelClassName="sr-only" value={sort} onValueChange={setSort} options={SORTS} containerClassName="w-40!" />
        </div>
      </div>

      {shown.length ? (
        <ul key={kind + sort} className="mt-3 grid grid-cols-2 gap-2 @lg:gap-3 @3xl:grid-cols-3 @7xl:grid-cols-4">
          {shown.map((item, index) => {
            const open = facts === item.name;
            const kept = saved.includes(item.name);
            const amount = added[item.name];
            return (
              <li key={item.name} style={{ "--i": Math.min(index, 8) }} className="shelf-card group relative flex flex-col overflow-hidden rounded-[1.6rem] bg-muted @lg:rounded-[2.25rem]">
                <div className="relative aspect-square overflow-hidden rounded-[1.6rem] @lg:rounded-[2.25rem] bg-[#f0f0ed]">
                  <img src={item.photo} alt="" width={900} height={900} loading="lazy" className="size-full object-cover transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.07] motion-reduce:transform-none" />
                  {item.was && <span className="absolute left-2 top-2 rounded-full bg-[#15130a] px-3 py-1.5 text-sm @lg:left-5 @lg:top-5 @lg:px-4 @lg:py-2 font-semibold text-white">${item.was - item.price} off</span>}
                  <div className="absolute right-2 top-2 grid gap-2 @lg:right-4 @lg:top-4">
                    <button type="button" aria-label={`Keep ${item.name} for later`} aria-pressed={kept} onClick={() => setSaved((list) => (kept ? list.filter((name) => name !== item.name) : [...list, item.name]))} className={`hidden size-11 cursor-pointer place-items-center rounded-full bg-background @lg:grid transition-transform duration-300 hover:scale-110 active:scale-90 motion-reduce:transform-none ${focus}`}><Heart size={18} aria-hidden="true" className={kept ? "fill-current" : ""} /></button>
                    <button type="button" aria-label={`Details of ${item.name}`} aria-expanded={open} onClick={() => setFacts(open ? null : item.name)} className={`relative z-10 grid size-11 cursor-pointer place-items-center rounded-full bg-background transition-transform duration-300 hover:scale-110 active:scale-90 motion-reduce:transform-none ${focus}`}>{open ? <X size={18} aria-hidden="true" /> : <Info size={18} aria-hidden="true" />}</button>
                  </div>
                  <ul inert={!open} className={`absolute inset-x-2 bottom-2 grid gap-2 rounded-[1.25rem] bg-foreground p-3 text-sm font-medium @lg:rounded-[1.75rem] @lg:p-5 @lg:text-base text-background transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none ${open ? "" : "translate-y-[calc(100%+1rem)]"}`}>{item.specs.map((spec) => <li key={spec}>{spec}</li>)}</ul>
                </div>
                <div className="flex flex-1 items-end justify-between gap-1 p-2 pl-3 @lg:gap-3 @lg:p-5 @lg:pl-6">
                  <div><h3 className="text-lg font-semibold tracking-tight @lg:text-2xl">{item.name}</h3><p className="hidden text-secondary @lg:block">{item.line}</p><p className="font-semibold tabular-nums @lg:mt-3 @lg:text-xl">${item.price}{item.was && <s className="ml-2 text-sm font-normal @lg:text-base text-secondary"><span className="sr-only">was </span>${item.was}</s>}</p></div>
                  <button type="button" aria-label={amount ? `Add another ${item.name}, ${amount} added` : `Add ${item.name} to your bag`} onClick={() => add(item)} className={`flex h-11 shrink-0 @lg:h-14 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-primary font-semibold text-primary-foreground transition-[width,scale] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] active:scale-90 motion-reduce:transition-none ${amount ? "w-16 gap-1 @lg:w-24 @lg:gap-2" : "w-11 @lg:w-14"} ${focus}`}><Plus size={22} aria-hidden="true" className={`shrink-0 transition-transform duration-500 group-hover:rotate-90 motion-reduce:transform-none`} />{amount && <span className="tabular-nums">{amount}</span>}</button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : <div className="mt-3 rounded-[2.25rem] bg-muted py-16"><EmptyState icon={<Minus size={28} aria-hidden="true" />} title="We do not sell that" description="Sixteen things is not many. Try a higher price or another word." action={<Button size="md" className="rounded-full" onClick={() => pick("All")}>Show everything</Button>} /></div>}
    </section>
  );
}
