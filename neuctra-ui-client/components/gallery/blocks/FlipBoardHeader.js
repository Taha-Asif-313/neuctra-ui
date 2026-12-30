"use client";

import { useState } from "react";
import { Drawer, IconButton } from "@neuctra/ui";
import { Menu, X } from "lucide-react";

const LINKS = [["Trips", "#trips", "Open"], ["Trains", "#trains", "On time"], ["Maps", "#maps", "New"], ["Tickets", "#tickets", "Open"]];
// Every letter is a small flap. Pointing at a word turns them over, from left to right.
const CSS = `
.flap { perspective: 12rem; }
.flap-turn { display: block; transform-origin: center; backface-visibility: hidden; }
@media (prefers-reduced-motion: no-preference) {
  .flaps:hover .flap-turn, .flaps:focus-visible .flap-turn, .flaps-in .flap-turn { animation: flap .42s steps(6) backwards; animation-delay: calc(var(--i) * 45ms); }
}
@keyframes flap { from { transform: rotateX(-90deg); } 60% { transform: rotateX(20deg); } to { transform: none; } }`;

function Flaps({ text, size = "" }) {
  return (
    <span className={`flex gap-0.5 font-mono font-bold uppercase ${size}`}>
      <span className="sr-only">{text}</span>
      {[...text].map((letter, index) => <span key={index} aria-hidden="true" className="flap relative bg-foreground text-center text-background after:absolute after:inset-x-0 after:top-1/2 after:h-px after:bg-background/50"><span style={{ "--i": index }} className="flap-turn min-w-[1.45em] px-1 py-0.5">{letter === " " ? "\u00a0" : letter}</span></span>)}
    </span>
  );
}

export default function FlipBoardHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background text-foreground">
      <style>{CSS}</style>
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
        <a href="#top" className="text-2xl font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">Platform<span className="text-primary">9</span></a>
        <nav aria-label="Main" className="hidden gap-7 lg:flex">{LINKS.map(([label, href]) => <a key={href} href={href} className="flaps rounded py-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"><Flaps text={label} /></a>)}</nav>
        <a href="#book" className="inline-flex h-12 items-center rounded-md bg-primary px-5 font-semibold text-primary-foreground transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary max-sm:hidden">Find a train</a>
        <IconButton size="lg" variant="ghost" className="lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)} icon={<Menu size={24} aria-hidden="true" />} />
      </div>
      <Drawer isOpen={open} onClose={() => setOpen(false)} position="top" size="auto" ariaLabel="Menu" panelClassName="border-0 border-b border-border bg-background text-foreground shadow-none">
        <div className="flaps-in p-4">
          <div className="flex h-12 items-center justify-between"><p className="text-lg font-semibold">Where to?</p><IconButton size="lg" variant="ghost" aria-label="Close menu" onClick={() => setOpen(false)} icon={<X size={24} aria-hidden="true" />} /></div>
          <nav aria-label="Phone" className="mt-3">{LINKS.map(([label, href, state]) => <a key={href} href={href} onClick={() => setOpen(false)} className="flex items-center justify-between gap-3 border-t border-border py-3.5 focus-visible:outline-2 focus-visible:outline-primary"><Flaps text={label} size="text-2xl max-[359px]:text-lg" /><span className="font-medium">{state}</span></a>)}</nav>
          <a href="#book" onClick={() => setOpen(false)} className="mt-1 grid h-14 place-items-center rounded-md bg-primary text-lg font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Find a train</a>
        </div>
      </Drawer>
    </header>
  );
}
