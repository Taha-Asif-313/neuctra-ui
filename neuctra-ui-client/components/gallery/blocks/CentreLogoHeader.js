"use client";

import { useState } from "react";
import { Drawer, IconButton } from "@neuctra/ui";
import { Menu, ShoppingBag, X } from "lucide-react";

const LEFT = [["Coats", "#coats"], ["Knitwear", "#knitwear"], ["Shirts", "#shirts"]];
const RIGHT = [["Our mill", "#mill"], ["Repairs", "#repairs"]];
// The name starts large and shrinks into the bar with the first bit of scrolling.
// Browsers without scroll timelines keep the small size.
const CSS = `
.centre-name { font-size: 1.75rem; }
@supports (animation-timeline: scroll()) { @media (prefers-reduced-motion: no-preference) and (min-width: 1024px) {
  .centre-bar { animation: centre-bar linear both; animation-timeline: scroll(root); animation-range: 0 180px; }
  .centre-name { animation: centre-name linear both; animation-timeline: scroll(root); animation-range: 0 180px; }
} }
@keyframes centre-bar { from { height: 8.5rem; } to { height: 4.5rem; } }
@keyframes centre-name { from { font-size: 4.75rem; } to { font-size: 1.75rem; } }`;
const link = "relative py-3 after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-500 hover:after:origin-left hover:after:scale-x-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-reduce:after:transition-none";

export default function CentreLogoHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 border-b border-foreground bg-background text-foreground">
      <style>{CSS}</style>
      <div className="centre-bar mx-auto grid h-18 max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-6 px-3 sm:px-6">
        <nav aria-label="Shop" className="hidden gap-7 text-[0.95rem] lg:flex">{LEFT.map(([label, href]) => <a key={href} href={href} className={link}>{label}</a>)}</nav>
        <IconButton size="md" variant="ghost" className="rounded-none lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)} icon={<Menu size={22} aria-hidden="true" />} />
        <a href="#top" className="centre-name font-serif leading-none tracking-[-0.04em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">Aldermoor</a>
        <div className="flex items-center justify-end gap-7 text-[0.95rem]">
          <nav aria-label="About" className="hidden gap-7 lg:flex">{RIGHT.map(([label, href]) => <a key={href} href={href} className={link}>{label}</a>)}</nav>
          <a href="#bag" aria-label="Bag, 2 items" className="flex h-11 items-center gap-2 px-2 focus-visible:outline-2 focus-visible:outline-primary"><ShoppingBag size={20} strokeWidth={1.6} aria-hidden="true" /><span aria-hidden="true" className="tabular-nums">2</span></a>
        </div>
      </div>
      <Drawer isOpen={open} onClose={() => setOpen(false)} position="left" size="min(100vw, 24rem)" ariaLabel="Menu" panelClassName="border-0 bg-background text-foreground shadow-none">
        <div className="flex h-full flex-col">
          <div className="flex h-18 items-center border-b border-foreground px-3"><IconButton size="md" variant="ghost" className="rounded-none" aria-label="Close menu" onClick={() => setOpen(false)} icon={<X size={22} aria-hidden="true" />} /></div>
          <nav aria-label="Phone" className="px-6 py-6 font-serif text-4xl tracking-[-0.03em]">
            {[...LEFT, ...RIGHT].map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)} className="block py-2.5 focus-visible:outline-2 focus-visible:outline-primary">{label}</a>)}
          </nav>
          <img src="/gallery/photos/wear-coat.webp" alt="" width={800} height={1000} loading="lazy" className="min-h-0 w-full flex-1 object-cover" />
        </div>
      </Drawer>
    </header>
  );
}
