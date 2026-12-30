"use client";

import { useState } from "react";
import { Phone } from "lucide-react";

const TABS = [["Fees", "#fees"], ["Wills", "#wills"], ["Property", "#property"], ["Family", "#family"], ["Our people", "#people"]];

/** Folder tabs. The open one has the page's own colour, so it reads as the front sheet. */
export default function FolderTabsHeader() {
  const [on, setOn] = useState(0);
  return (
    <header className="bg-foreground pt-4 text-background">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
        <a href="#top" className="font-serif text-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-background sm:text-3xl">Penhale & Rusk</a>
        <a href="tel:+15550168" className="flex h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"><Phone size={17} aria-hidden="true" />555 0168</a>
      </div>
      <nav aria-label="Main" className="mx-auto mt-5 max-w-7xl overflow-x-auto px-4 [scrollbar-width:none] sm:px-8">
        <ul className="flex min-w-max items-end pt-1.5">
          {TABS.map(([label, href], index) => {
            const open = index === on;
            return (
              <li key={href} style={{ zIndex: open ? 10 : TABS.length - index }} className="relative -mr-3">
                <a href={href} aria-current={open ? "page" : undefined} onClick={(event) => { setOn(index); event.currentTarget.scrollIntoView({ inline: "center", block: "nearest" }); }} className={`group relative flex items-center px-8 text-lg font-semibold outline-none transition-[height] duration-300 motion-reduce:transition-none sm:px-12 ${open ? "h-14 text-foreground" : "h-11 hover:h-13"}`}>
                  <svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true" className={`absolute inset-0 size-full ${open ? "fill-background" : "fill-foreground"}`}><path d="M0 61C14 61 14 1 32 1H168C186 1 186 61 200 61Z" className={open ? "stroke-background" : "stroke-background"} strokeWidth="1.5" vectorEffect="non-scaling-stroke" /></svg>
                  <span className="relative rounded group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-current">{label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
