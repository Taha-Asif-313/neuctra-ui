"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";

const LINKS = [["Machines", "#machines"], ["Parts", "#parts"], ["Service", "#service"], ["Used", "#used"]];
// Each cell fills from the edge at the bottom, and empties at the top.
const cell = "group relative flex items-center overflow-hidden border-foreground px-5 text-lg font-medium focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-primary before:absolute before:inset-0 before:origin-top before:scale-y-0 before:bg-primary before:transition-transform before:duration-500 before:ease-[cubic-bezier(.7,0,.15,1)] hover:before:origin-bottom hover:before:scale-y-100 motion-reduce:before:transition-none";
const text = "relative transition-colors duration-300 group-hover:text-primary-foreground";

export default function CellGridHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 border-b-2 border-foreground bg-background text-foreground">
      <div className="mx-auto grid h-18 max-w-7xl grid-cols-[1fr_auto] border-foreground lg:grid-cols-[1.5fr_repeat(4,1fr)_1.5fr] xl:border-x-2">
        <a href="#top" className="flex items-center px-5 text-2xl font-extrabold uppercase tracking-tight focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-primary">Brackwell</a>
        {LINKS.map(([label, href]) => <a key={href} href={href} className={`${cell} border-l-2 max-lg:hidden`}><span className={text}>{label}</span></a>)}
        <a href="#dealer" className="group flex items-center justify-between gap-3 bg-foreground px-5 text-lg font-medium text-background focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-primary max-lg:hidden">Find a dealer<ArrowRight size={22} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1.5 motion-reduce:transform-none" /></a>
        <button type="button" aria-expanded={open} aria-controls="cell-menu" onClick={() => setOpen(!open)} className="w-28 cursor-pointer border-l-2 border-foreground bg-foreground text-lg font-medium text-background focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-primary lg:hidden">{open ? "Close" : "Menu"}</button>
      </div>
      <nav id="cell-menu" aria-label="Phone" hidden={!open} className="absolute inset-x-0 top-full border-y-2 border-foreground bg-background lg:hidden">
        <div className="grid grid-cols-2">
          {LINKS.map(([label, href], index) => <a key={href} href={href} onClick={() => setOpen(false)} className={`${cell} h-32 !items-end border-b-2 pb-4 !text-2xl font-semibold ${index % 2 ? "border-l-2" : ""}`}><span className={text}>{label}</span></a>)}
          <a href="#dealer" onClick={() => setOpen(false)} className="col-span-2 flex h-20 items-center justify-between bg-primary px-5 text-2xl font-semibold text-primary-foreground focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-current">Find a dealer<ArrowRight size={28} aria-hidden="true" /></a>
        </div>
      </nav>
    </header>
  );
}
