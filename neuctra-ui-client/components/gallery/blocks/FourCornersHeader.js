"use client";

import { useState } from "react";
import { Drawer } from "@neuctra/ui";

const LINKS = [["Portraits", "#portraits"], ["Places", "#places"], ["Books", "#books"]];
const chip = "pointer-events-auto bg-background px-3 py-2 text-foreground transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

/** The page keeps the whole screen: the name, the links, the place and the address each take a corner. */
export default function FourCornersHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-3 text-lg font-medium leading-6 sm:p-5">
      <div className="flex items-start justify-between">
        <a href="#top" className={chip}>Ines Okafor</a>
        <nav aria-label="Main" className="hidden flex-col items-end gap-px sm:flex">{LINKS.map(([label, href]) => <a key={href} href={href} className={`${chip} origin-right duration-200 hover:pr-8`}>{label}</a>)}</nav>
        <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className={`${chip} cursor-pointer sm:hidden`}>Index</button>
      </div>
      <div className="flex items-end justify-between gap-3">
        <p className="bg-background px-3 py-2 text-foreground">Lisbon<span className="max-sm:hidden">, free from March</span></p>
        <a href="mailto:hello@example.com" className="pointer-events-auto bg-primary px-3 py-2 text-primary-foreground transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Write to me</a>
      </div>
      <Drawer isOpen={open} onClose={() => setOpen(false)} size="100vw" ariaLabel="Index" panelClassName="pointer-events-auto border-0 bg-background text-foreground shadow-none">
        <div className="flex h-full flex-col justify-between p-3">
          <button type="button" onClick={() => setOpen(false)} className="ml-auto h-10 cursor-pointer bg-foreground px-3 text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Close</button>
          <nav aria-label="Phone">{LINKS.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)} className="block text-[17vw] font-medium leading-[1.05] tracking-[-0.06em] focus-visible:outline-2 focus-visible:outline-primary">{label}</a>)}</nav>
        </div>
      </Drawer>
    </header>
  );
}
