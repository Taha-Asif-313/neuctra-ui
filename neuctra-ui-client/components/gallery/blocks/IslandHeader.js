"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

const LINKS = [["Rooms", "#rooms", "Six, all facing the water"], ["Kitchen", "#kitchen", "Dinner at seven, one long table"], ["Sauna", "#sauna", "Heated from four o'clock"], ["Getting here", "#route", "Boat at 10:15 and 16:40"]];
const ring = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-background";

/** One dark tab hangs from the top edge. It grows into the menu, on a phone as well as on a wide screen. */
export default function IslandHeader() {
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => { if (event.key === "Escape" || (event.type === "pointerdown" && !box.current.contains(event.target))) setOpen(false); };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    return () => { document.removeEventListener("keydown", close); document.removeEventListener("pointerdown", close); };
  }, [open]);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center">
      <div ref={box} className={`pointer-events-auto rounded-b-[1.75rem] bg-foreground px-2 pb-2 text-background transition-[width] duration-500 ease-[cubic-bezier(.3,1,.3,1)] motion-reduce:transition-none ${open ? "w-[min(100vw-1rem,44rem)]" : "w-[min(100vw-1rem,22rem)]"}`}>
        <div className="flex h-14 items-center justify-between gap-3 pl-4">
          <a href="#top" className={`rounded-lg text-lg font-semibold tracking-tight ${ring}`}>Saltholm</a>
          <div className="flex items-center gap-1">
            <a href="#book" className={`inline-flex h-11 items-center rounded-full px-4 text-sm font-semibold hover:bg-background/15 ${ring}`}>Book</a>
            <button type="button" aria-expanded={open} aria-controls="island-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)} className={`grid size-11 cursor-pointer place-items-center rounded-full bg-background text-foreground ${ring}`}>
              {open ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
            </button>
          </div>
        </div>
        <div className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.3,1,.3,1)] motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
          <nav id="island-menu" aria-label="Main" inert={!open} className="overflow-hidden">
            <ul className="grid gap-1 pt-2 sm:grid-cols-2">
              {LINKS.map(([label, href, note]) => (
                <li key={href}>
                  <a href={href} onClick={() => setOpen(false)} className={`group flex h-full items-start justify-between gap-3 rounded-[1.25rem] bg-background/10 p-4 transition-colors hover:bg-background hover:text-foreground ${ring}`}>
                    <span><span className="block text-xl font-semibold tracking-tight">{label}</span><span className="mt-1 block text-sm">{note}</span></span>
                    <ArrowUpRight size={20} aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}
