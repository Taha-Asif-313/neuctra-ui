"use client";

import { useState } from "react";
import { Drawer, IconButton } from "@neuctra/ui";
import { Menu, X } from "lucide-react";

const SIDES = {
  Home: { links: [["Fibre at home", "#fibre"], ["Mobile", "#mobile"], ["Television", "#tv"], ["Moving house", "#moving"]], action: "Check my address" },
  Business: { links: [["Office lines", "#lines"], ["Fixed addresses", "#ip"], ["Many locations", "#sites"], ["Repair in 4 hours", "#repair"]], action: "Ask for a quote" },
};
// The links that belong to the other side leave upwards and the new ones follow, one after the other.
const CSS = `
.side-link { animation: side-link .5s cubic-bezier(.2,.8,.2,1) backwards; }
@keyframes side-link { from { transform: translateY(110%); } }
@media (prefers-reduced-motion: reduce) { .side-link { animation: none; } }`;

function Switch({ side, onChange }) {
  return (
    <div role="group" aria-label="Who are you?" className="relative grid grid-cols-2 border-2 border-foreground font-semibold">
      <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1/2 bg-foreground transition-transform duration-500 ease-[cubic-bezier(.7,0,.15,1)] motion-reduce:transition-none ${side === "Business" ? "translate-x-full" : ""}`} />
      {Object.keys(SIDES).map((name) => <button key={name} type="button" aria-pressed={side === name} onClick={() => onChange(name)} className={`relative h-10 cursor-pointer px-5 transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary ${side === name ? "text-background" : ""}`}>{name}</button>)}
    </div>
  );
}

export default function AudienceHeader() {
  const [side, setSide] = useState("Home");
  const [open, setOpen] = useState(false);
  const { links, action } = SIDES[side];
  return (
    <header className="sticky top-0 z-30 border-b-2 border-foreground bg-background text-foreground">
      <style>{CSS}</style>
      <div className="mx-auto flex h-20 max-w-7xl items-center gap-8 px-4 sm:px-6">
        <a href="#top" className="text-2xl font-black tracking-tighter focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">wirefield</a>
        <div className="max-lg:hidden"><Switch side={side} onChange={setSide} /></div>
        <nav aria-label={`${side} services`} className="mr-auto hidden lg:block">
          <ul className="flex gap-6 font-medium">{links.map(([label, href], index) => <li key={href} className="overflow-hidden"><a href={href} style={{ animationDelay: `${index * 50}ms` }} className="side-link block py-2.5 decoration-primary decoration-3 underline-offset-8 hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary">{label}</a></li>)}</ul>
        </nav>
        <a href="#start" className="ml-auto inline-flex h-12 items-center whitespace-nowrap bg-primary px-5 font-semibold text-primary-foreground transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary max-sm:hidden">{action}</a>
        <IconButton size="lg" variant="ghost" className="rounded-none max-sm:ml-auto lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)} icon={<Menu size={26} aria-hidden="true" />} />
      </div>
      <Drawer isOpen={open} onClose={() => setOpen(false)} size="100vw" ariaLabel="Menu" panelClassName="border-0 bg-background text-foreground shadow-none">
        <div className="flex h-full flex-col p-4">
          <div className="flex items-center justify-between gap-4"><Switch side={side} onChange={setSide} /><IconButton size="lg" variant="ghost" className="rounded-none" aria-label="Close menu" onClick={() => setOpen(false)} icon={<X size={26} aria-hidden="true" />} /></div>
          <nav aria-label="Phone" className="mt-6 border-t-2 border-foreground">{links.map(([label, href], index) => <a key={href} href={href} onClick={() => setOpen(false)} className="block overflow-hidden border-b border-border text-3xl font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-primary"><span style={{ animationDelay: `${index * 50}ms` }} className="side-link block py-4">{label}</span></a>)}</nav>
          <a href="#start" onClick={() => setOpen(false)} className="mt-auto grid h-14 place-items-center bg-primary text-lg font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">{action}</a>
        </div>
      </Drawer>
    </header>
  );
}
