"use client";

import { useState } from "react";
import { CommandPalette, Kbd } from "@neuctra/ui";
import { Bus, FileText, Library, Recycle, School, Search, Siren, Trees, Wallet } from "lucide-react";

const go = (id) => () => { window.location.hash = id; };
const GROUPS = [
  { heading: "Most asked", items: [
    { id: "bins", label: "Bin collection days", icon: <Recycle />, keywords: ["waste", "rubbish", "recycling"], onSelect: go("bins") },
    { id: "tax", label: "Pay council tax", icon: <Wallet />, keywords: ["bill", "payment"], onSelect: go("tax") },
    { id: "permit", label: "Parking permits", icon: <FileText />, keywords: ["car", "resident"], onSelect: go("permit") },
    { id: "report", label: "Report a problem in your street", icon: <Siren />, keywords: ["pothole", "light", "broken"], onSelect: go("report") },
  ] },
  { heading: "Places", items: [
    { id: "schools", label: "Schools and nurseries", icon: <School />, onSelect: go("schools") },
    { id: "libraries", label: "Libraries", icon: <Library />, keywords: ["books"], onSelect: go("libraries") },
    { id: "parks", label: "Parks and playgrounds", icon: <Trees />, onSelect: go("parks") },
    { id: "buses", label: "Buses and routes", icon: <Bus />, keywords: ["transport"], onSelect: go("buses") },
  ] },
];
const QUICK = [["Bins", "#bins"], ["Pay", "#tax"], ["Parking", "#permit"], ["Report", "#report"]];

/** Search is the menu: one wide field finds every page, from the keyboard too. */
export default function SearchFirstHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background text-foreground">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6 lg:flex-nowrap">
        <a href="#top" className="flex items-center gap-3 text-lg font-bold leading-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
          <svg viewBox="0 0 36 40" width="32" height="36" aria-hidden="true"><path d="M1 1h34v20c0 10-8 15-17 18C9 36 1 31 1 21Z" className="fill-primary" /><path d="M7 24c4-5 7-5 11 0s7 5 11 0M7 16c4-5 7-5 11 0s7 5 11 0" fill="none" className="stroke-primary-foreground" strokeWidth="2.5" /></svg>
          <span>Merebrook<br />Council</span>
        </a>
        <button type="button" onClick={() => setOpen(true)} className="group flex h-14 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-xl border-2 border-foreground bg-background px-4 text-left text-lg transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary max-lg:order-last max-lg:basis-full">
          <Search size={21} aria-hidden="true" className="shrink-0" /><span className="flex-1 truncate">What do you need?</span><Kbd size="sm" className="max-sm:hidden">Ctrl K</Kbd>
        </button>
        <nav aria-label="Quick links" className="max-lg:basis-full">
          <ul className="flex justify-between lg:gap-1">{QUICK.map(([label, href]) => <li key={href}><a href={href} className="flex h-11 items-center rounded-lg px-3 font-semibold underline decoration-2 underline-offset-6 hover:decoration-primary focus-visible:outline-2 focus-visible:outline-primary max-sm:px-1">{label}</a></li>)}</ul>
        </nav>
      </div>
      <CommandPalette open={open} onOpenChange={setOpen} hotkey="k" placeholder="Try bins, parking or schools" emptyMessage="No page with that name. Call 555 0100 and we will find it." ariaLabel="Find a page" groups={GROUPS} />
    </header>
  );
}
