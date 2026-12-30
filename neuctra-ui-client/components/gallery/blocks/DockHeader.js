"use client";

import { useState } from "react";
import { Drawer } from "@neuctra/ui";
import { Clapperboard, House, Mail, Plus, UserRound } from "lucide-react";

const LINKS = [["Home", "#top", House], ["Films", "#films", Clapperboard], ["About", "#about", UserRound], ["Contact", "#contact", Mail]];
const MORE = [["Behind the scenes", "#behind"], ["Gear list", "#gear"], ["Press photos", "#press"], ["Prices", "#prices"]];

/** The menu sits at the bottom, where a thumb already is. The open page shows its name. */
export default function DockHeader() {
  const [on, setOn] = useState(0);
  const [more, setMore] = useState(false);
  return (
    <header className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-3">
      <nav aria-label="Main" className="flex items-center gap-1 rounded-2xl border border-border bg-background p-1.5 text-foreground">
        {LINKS.map(([label, href, Icon], index) => (
          <a key={href} href={href} onClick={() => setOn(index)} aria-label={label} aria-current={index === on ? "page" : undefined} className={`group flex h-12 min-w-12 items-center justify-center rounded-xl px-3.5 font-semibold transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${index === on ? "bg-foreground text-background" : "hover:bg-muted"}`}>
            <Icon size={20} aria-hidden="true" className="shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 motion-reduce:transform-none" />
            <span aria-hidden="true" className={`grid transition-[grid-template-columns] duration-500 ease-[cubic-bezier(.3,1,.3,1)] motion-reduce:transition-none ${index === on ? "grid-cols-[1fr]" : "grid-cols-[0fr]"}`}><span className="overflow-hidden whitespace-nowrap"><span className="pl-2">{label}</span></span></span>
          </a>
        ))}
        <button type="button" aria-haspopup="dialog" aria-label="More pages" onClick={() => setMore(true)} className="grid size-12 cursor-pointer place-items-center rounded-xl bg-primary text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"><Plus size={20} aria-hidden="true" className={`transition-transform duration-300 motion-reduce:transition-none ${more ? "rotate-45" : ""}`} /></button>
      </nav>
      <Drawer isOpen={more} onClose={() => setMore(false)} position="bottom" size="auto" ariaLabel="More pages" panelClassName="mx-auto max-w-xl rounded-t-3xl border-border bg-background text-foreground shadow-none">
        <nav aria-label="More" className="p-3 pb-6">
          <button type="button" aria-label="Close" onClick={() => setMore(false)} className="mx-auto mb-1 grid h-11 w-24 cursor-pointer place-items-center rounded-lg focus-visible:outline-2 focus-visible:outline-primary"><span className="h-1.5 w-12 rounded-full bg-foreground" /></button>
          {MORE.map(([label, href]) => <a key={href} href={href} onClick={() => setMore(false)} className="block rounded-xl px-4 py-3.5 text-2xl font-semibold tracking-tight hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary">{label}</a>)}
        </nav>
      </Drawer>
    </header>
  );
}
