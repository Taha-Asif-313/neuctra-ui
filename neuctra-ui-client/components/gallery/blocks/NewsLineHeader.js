"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Pause, Play, X } from "lucide-react";

const NEWS = [["Autumn courses are open for booking", "#autumn"], ["The pool is closed on Friday morning", "#pool"], ["New: swimming for over-sixties", "#sixties"]];
const LINKS = [["Pool", "#pool"], ["Classes", "#classes"], ["Learn to swim", "#learn"], ["Prices", "#prices"], ["Opening hours", "#hours"]];
const ring = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current";

/** Short news rolls through a line above the bar. Visitors can stop it or close it. */
export default function NewsLineHeader() {
  const [on, setOn] = useState(0);
  const [still, setStill] = useState(false);
  const [closed, setClosed] = useState(false);
  const [open, setOpen] = useState(false);
  const line = useRef(null);

  useEffect(() => {
    if (still || closed || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = setInterval(() => { if (!document.hidden && !line.current?.matches(":hover, :focus-within")) setOn((value) => (value + 1) % NEWS.length); }, 4500);
    return () => clearInterval(timer);
  }, [still, closed]);

  return (
    <header className="sticky top-0 z-30 bg-background text-foreground">
      {!closed && (
        <div ref={line} role="region" aria-label="News" className="bg-primary text-primary-foreground">
          <div className="mx-auto flex h-11 max-w-7xl items-center gap-1 pl-4 sm:pl-6">
            <div className="relative h-full min-w-0 flex-1 overflow-hidden">
              {NEWS.map(([text, href], index) => <a key={text} href={href} inert={index !== on} style={{ transform: `translateY(${(index - on) * 100}%)` }} className={`absolute inset-0 flex items-center font-semibold underline-offset-4 transition-transform duration-700 ease-[cubic-bezier(.7,0,.15,1)] hover:underline motion-reduce:transition-none ${ring}`}><span className="truncate">{text}</span></a>)}
            </div>
            <button type="button" onClick={() => { setStill(!still); }} aria-label={still ? "Play news" : "Pause news"} className={`grid size-11 shrink-0 cursor-pointer place-items-center ${ring}`}>{still ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}</button>
            <button type="button" onClick={() => setClosed(true)} aria-label="Close news" className={`grid size-11 shrink-0 cursor-pointer place-items-center ${ring}`}><X size={18} aria-hidden="true" /></button>
          </div>
        </div>
      )}
      <div className="border-b border-border">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
          <a href="#top" className="flex items-center gap-2.5 text-xl font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"><svg viewBox="0 0 34 24" width="34" height="24" fill="none" strokeWidth="4" strokeLinecap="round" aria-hidden="true" className="stroke-primary"><path d="M2 7c5-6 10-6 15 0s10 6 15 0M2 18c5-6 10-6 15 0s10 6 15 0" /></svg>Lido Eastgate</a>
          <nav aria-label="Main" className="hidden gap-1 font-medium lg:flex">{LINKS.map(([label, href]) => <a key={href} href={href} className="rounded-lg px-4 py-3 transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-primary">{label}</a>)}</nav>
          <button type="button" aria-expanded={open} aria-controls="news-line-menu" onClick={() => setOpen(!open)} className="flex h-11 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-lg font-semibold focus-visible:outline-2 focus-visible:outline-primary lg:hidden">Menu<ChevronDown size={20} aria-hidden="true" className={`transition-transform duration-300 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} /></button>
        </div>
        {/* On a phone the menu pushes the page down instead of covering it. */}
        <div className={`grid transition-[grid-template-rows] duration-400 motion-reduce:transition-none lg:hidden ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
          <nav id="news-line-menu" aria-label="Phone" inert={!open} className="overflow-hidden"><ul className="grid grid-cols-2 gap-px border-t border-border bg-border">{LINKS.map(([label, href], index) => <li key={href} className={index === 0 ? "col-span-2" : ""}><a href={href} onClick={() => setOpen(false)} className="flex h-20 items-end bg-background p-4 text-lg font-semibold focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary">{label}</a></li>)}</ul></nav>
        </div>
      </div>
    </header>
  );
}
