"use client";

import { useState } from "react";
import { Drawer, IconButton } from "@neuctra/ui";
import { Menu, X } from "lucide-react";

const LINKS = [["Work", "#work"], ["What we make", "#make"], ["How", "#how"], ["Price", "#price"], ["Questions", "#questions"]];
// The line under the bar fills while the page scrolls. Browsers without scroll timelines leave it out.
const CSS = `
.progress-line { transform: scaleX(0); transform-origin: left; }
@supports (animation-timeline: scroll()) { .progress-line { animation: progress-line linear both; animation-timeline: scroll(root); } }
@keyframes progress-line { to { transform: scaleX(1); } }`;

export default function ProgressHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-3 z-40 px-3">
      <style>{CSS}</style>
      <div className="relative mx-auto flex max-w-5xl items-center justify-between gap-3 overflow-hidden rounded-full bg-foreground p-1.5 pl-6 text-background">
        <a href="#top" className="rounded-lg text-lg font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-background">Northfold</a>
        <nav aria-label="Main" className="hidden text-sm font-medium md:flex">
          {LINKS.map(([label, href]) => <a key={href} href={href} className="rounded-full px-4 py-2.5 transition-colors duration-300 hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-background">{label}</a>)}
        </nav>
        <div className="flex items-center gap-1">
          <a href="#contact" className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-transform duration-300 hover:scale-[1.04] focus-visible:outline-2 focus-visible:outline-background motion-reduce:transform-none">Tell us your idea</a>
          <IconButton size="md" variant="ghost" className="rounded-full text-background hover:bg-background/15 md:hidden" aria-label="Open menu" onClick={() => setOpen(true)} icon={<Menu size={20} aria-hidden="true" />} />
        </div>
        <span aria-hidden="true" className="progress-line absolute inset-x-0 bottom-0 h-[3px] bg-primary" />
      </div>
      <Drawer isOpen={open} onClose={() => setOpen(false)} ariaLabel="Site menu" panelClassName="bg-background text-foreground">
        <nav aria-label="Phone" className="flex flex-col gap-1 p-5 text-3xl font-semibold tracking-tight">
          <IconButton size="md" variant="ghost" className="self-end rounded-full" aria-label="Close menu" onClick={() => setOpen(false)} icon={<X size={20} aria-hidden="true" />} />
          {LINKS.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)} className="rounded-2xl px-4 py-3 transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary">{label}</a>)}
        </nav>
      </Drawer>
    </header>
  );
}
