"use client";

import { useEffect, useRef, useState } from "react";
import { Globe, Menu, X } from "lucide-react";

const LINKS = [["Backpacks", "#backpacks"], ["Cases", "#cases"], ["Small things", "#small"], ["Repairs", "#repairs"]];
// price: a real shop reads this from its own price list.
const REGIONS = [
  { name: "United Kingdom", short: "UK", currency: "GBP", price: 140, delivery: "2 days, free" },
  { name: "Germany", short: "DE", currency: "EUR", price: 165, delivery: "3 days, free" },
  { name: "United States", short: "US", currency: "USD", price: 180, delivery: "5 days, $12" },
  { name: "Japan", short: "JP", currency: "JPY", price: 27000, delivery: "6 days, ¥1,800" },
  { name: "Pakistan", short: "PK", currency: "PKR", price: 49000, delivery: "7 days, Rs 3,200" },
  { name: "Brazil", short: "BR", currency: "BRL", price: 990, delivery: "9 days, R$60" },
];
const money = ({ price, currency }) => new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 0 }).format(price);
const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

/** Shows what a country changes, price and delivery, before anyone picks it. */
export default function RegionHeader() {
  const [region, setRegion] = useState(REGIONS[0]);
  const [open, setOpen] = useState(null); // "region", "menu" or null
  const bar = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => { if (event.key === "Escape" || (event.type === "pointerdown" && !bar.current.contains(event.target))) setOpen(null); };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    return () => { document.removeEventListener("keydown", close); document.removeEventListener("pointerdown", close); };
  }, [open]);

  return (
    <header ref={bar} className="sticky top-0 z-30 bg-primary text-primary-foreground">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#top" className="text-2xl font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current">Carrel</a>
        <nav aria-label="Main" className="hidden gap-2 text-lg font-semibold lg:flex">{LINKS.map(([label, href]) => <a key={href} href={href} className="rounded-md px-4 py-2.5 transition-colors hover:bg-primary-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-current">{label}</a>)}</nav>
        <div className="flex gap-2">
          <button type="button" aria-expanded={open === "region"} aria-controls="region-panel" aria-label={`Country: ${region.name}. Change`} onClick={() => setOpen(open === "region" ? null : "region")} className="flex h-11 cursor-pointer items-center gap-2 rounded-md bg-primary-foreground px-3.5 font-semibold text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"><Globe size={18} aria-hidden="true" />{region.short}, {region.currency}</button>
          <button type="button" aria-expanded={open === "menu"} aria-controls="region-menu" aria-label={open === "menu" ? "Close menu" : "Open menu"} onClick={() => setOpen(open === "menu" ? null : "menu")} className="grid size-11 cursor-pointer place-items-center rounded-md focus-visible:outline-2 focus-visible:outline-current lg:hidden">{open === "menu" ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}</button>
        </div>
      </div>
      <section id="region-panel" aria-label="Choose a country" hidden={open !== "region"} className="absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-b border-border bg-background text-foreground">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_2.4fr] lg:py-10">
          <div><h2 className="text-2xl font-bold tracking-tight">Where do we send it?</h2><p aria-live="polite" className="mt-2 text-lg leading-7">The Day backpack is {money(region)} in {region.name}. Delivery: {region.delivery}.</p></div>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {REGIONS.map((item) => { const chosen = item.short === region.short; return <li key={item.short}><button type="button" aria-pressed={chosen} onClick={() => setRegion(item)} className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left transition-colors ${ring} ${chosen ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground"}`}><span className="font-semibold">{item.name}<span className="block text-sm font-normal">{item.delivery}</span></span><span className="font-semibold tabular-nums">{money(item)}</span></button></li>; })}
          </ul>
        </div>
      </section>
      <nav id="region-menu" aria-label="Phone" hidden={open !== "menu"} className="absolute inset-x-0 top-full bg-primary px-4 pb-4 lg:hidden">{LINKS.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(null)} className="block border-t border-primary-foreground py-3.5 text-2xl font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-current">{label}</a>)}</nav>
    </header>
  );
}
