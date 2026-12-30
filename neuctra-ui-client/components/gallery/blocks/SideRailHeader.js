"use client";

import { useState } from "react";
import { BookOpen, CalendarDays, Hammer, MapPin } from "lucide-react";

const LINKS = [["Courses", "#courses", BookOpen], ["Dates", "#dates", CalendarDays], ["Workshop", "#workshop", Hammer], ["Visit", "#visit", MapPin]];

/** A rail on the left edge from 1024px, a tab bar at the bottom below that. Give the page lg:pl-24 and max-lg:pb-20. */
export default function SideRailHeader() {
  const [on, setOn] = useState(0);
  return (
    <header className="fixed z-40 flex bg-primary text-primary-foreground max-lg:inset-x-0 max-lg:bottom-0 lg:inset-y-0 lg:left-0 lg:w-24 lg:flex-col">
      <a href="#top" aria-label="Kilnhouse, home" className="hidden h-24 place-items-center focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary-foreground lg:grid">
        <svg viewBox="0 0 40 40" width="44" height="44" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" aria-hidden="true"><path d="M6 35V17C6 9 12 5 20 5s14 4 14 12v18Z" /><path d="M15 35v-9a5 5 0 0 1 10 0v9" /></svg>
      </a>
      <nav aria-label="Main" className="relative grid flex-1 grid-cols-4 lg:grid-cols-1 lg:grid-rows-4">
        {/* One block slides behind the open link, sideways on a phone and down on the rail. */}
        <span aria-hidden="true" style={{ "--at": `${on * 100}%` }} className="absolute left-0 top-0 h-full w-1/4 translate-x-(--at) bg-foreground transition-transform duration-500 ease-[cubic-bezier(.7,0,.15,1)] motion-reduce:transition-none lg:h-1/4 lg:w-full lg:translate-x-0 lg:translate-y-(--at)" />
        {LINKS.map(([label, href, Icon], index) => (
          <a key={href} href={href} onClick={() => setOn(index)} aria-current={index === on ? "location" : undefined} className={`relative flex items-center justify-center gap-1.5 py-2.5 text-sm font-semibold transition-colors duration-300 max-lg:flex-col focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current lg:gap-3 lg:text-lg ${index === on ? "text-background" : ""}`}>
            <Icon size={20} aria-hidden="true" className="lg:hidden" /><span className="lg:rotate-180 lg:[writing-mode:vertical-rl]">{label}</span>
          </a>
        ))}
      </nav>
      <a href="#book" className="hidden h-24 place-items-center border-t border-primary-foreground text-center font-semibold leading-5 transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current lg:grid">Book a<br />place</a>
    </header>
  );
}
