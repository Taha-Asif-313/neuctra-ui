"use client";

import { useState } from "react";
import { ArrowUp } from "lucide-react";

// Top floor first, like the panel in a real lift.
const FLOORS = [["Roof terrace", "#roof", "Coffee and the view"], ["Studios", "#studios", "Rooms by the month"], ["Desks", "#desks", "A place by the day"], ["Meeting rooms", "#meeting", "Four to twenty people"], ["Ground floor", "#top", "Reception, bikes, post"]];

/** The site as a building. The lift rides to the floor you point at. */
export default function LiftFooter() {
  const [floor, setFloor] = useState(4);
  return (
    <footer className="bg-foreground text-background">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-8 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
        <div className="flex flex-col justify-between gap-8">
          <div><p className="text-5xl font-semibold tracking-[-0.05em] sm:text-7xl">Tallow Works</p><p className="mt-5 max-w-sm text-lg leading-7">Shared offices in an old candle factory. 19 Tallow Street, five minutes from the station.</p></div>
          <a href="#visit" className="inline-flex h-14 items-center self-start bg-primary px-7 text-lg font-semibold text-primary-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-background">Come and look around</a>
        </div>
        <nav aria-label="Footer" className="relative grid grid-cols-[5rem_1fr] border-2 border-background">
          <div aria-hidden="true" className="relative border-r-2 border-background">
            <span className="absolute inset-y-0 left-1/2 w-px bg-background/50" />
            <span style={{ transform: `translateY(${floor * 100}%)` }} className="absolute inset-x-0 top-0 h-1/5 p-1.5 transition-transform duration-700 ease-[cubic-bezier(.7,0,.15,1)] motion-reduce:transition-none"><span className="flex size-full items-center justify-center bg-primary text-primary-foreground"><ArrowUp size={24} /></span></span>
          </div>
          <ul>{FLOORS.map(([label, href, note], index) => <li key={href} className="border-background/50 not-last:border-b"><a href={href} onPointerEnter={() => setFloor(index)} onFocus={() => setFloor(index)} className="flex h-20 flex-col justify-center px-5 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-background sm:flex-row sm:items-center sm:justify-between"><span className={`text-2xl font-semibold tracking-tight transition-transform duration-500 motion-reduce:transition-none sm:text-3xl ${floor === index ? "translate-x-2" : ""}`}>{label}</span><span>{note}</span></a></li>)}</ul>
        </nav>
      </div>
    </footer>
  );
}
