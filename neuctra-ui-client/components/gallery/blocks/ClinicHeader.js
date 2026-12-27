"use client";

import { useState } from "react";
import { Drawer, IconButton } from "@neuctra/ui";
import { MapPin, Menu, Phone, X } from "lucide-react";

const LINKS = [["Your visit", "#visit"], ["Treatments", "#treatments"], ["Team", "#team"], ["Fees", "#fees"], ["Find us", "#find"], ["Questions", "#questions"]];

export default function ClinicHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 bg-background px-3 pb-3 sm:-top-10 text-foreground">
      <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-x-6 px-3 py-2.5 text-sm font-medium max-sm:hidden">
        <p className="flex items-center gap-2"><MapPin size={15} aria-hidden="true" className="text-primary" /><span>40 Park Row, next to the library</span></p>
        <p>Monday to Friday, 08:30 to 17:30</p>
      </div>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 max-sm:pt-3">
        <a href="#top" className="flex items-center gap-2.5 rounded-xl px-3 text-xl font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" className="fill-primary"><path d="M7.4 2C4.200 2 2 4.500 2 7.700c0 2.300.9 3.700 1.600 5.500.8 2.200.8 8.800 3.400 8.800 2.500 0 1.900-6.300 5-6.300s2.500 6.300 5 6.300c2.600 0 2.600-6.600 3.400-8.800.7-1.800 1.600-3.200 1.600-5.500C22 4.500 19.800 2 16.600 2 14.600 2 13.600 3 12 3S9.400 2 7.400 2Z" /></svg><span>Brightside</span>
        </a>
        <nav aria-label="Main" className="hidden rounded-full bg-muted p-1 text-sm font-medium lg:flex">
          {LINKS.map(([label, href]) => <a key={href} href={href} className="rounded-full px-4 py-2.5 transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-primary">{label}</a>)}
        </nav>
        <div className="flex items-center gap-1">
          <a href="tel:+15550123" aria-label="Call 555 0123" className="grid size-11 place-items-center rounded-full bg-muted transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"><Phone size={18} aria-hidden="true" /></a>
          <a href="#book" className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Book a visit</a>
          <IconButton size="md" variant="ghost" className="rounded-full lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)} icon={<Menu size={20} aria-hidden="true" />} />
        </div>
      </div>
      <Drawer isOpen={open} onClose={() => setOpen(false)} ariaLabel="Site menu" panelClassName="bg-background text-foreground">
        <nav aria-label="Phone" className="flex flex-col gap-1 p-5 text-xl font-semibold">
          <IconButton size="md" variant="ghost" className="self-end rounded-full" aria-label="Close menu" onClick={() => setOpen(false)} icon={<X size={20} aria-hidden="true" />} />
          {LINKS.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)} className="rounded-2xl px-4 py-3 hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary">{label}</a>)}
        </nav>
      </Drawer>
    </header>
  );
}
