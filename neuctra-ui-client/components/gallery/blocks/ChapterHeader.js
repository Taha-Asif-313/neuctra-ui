"use client";

import { useEffect, useRef, useState } from "react";
import { Drawer } from "@neuctra/ui";
import { List } from "lucide-react";

// The ids of the page's own sections, in order.
const CHAPTERS = [["The river", "river"], ["The mill", "mill"], ["The flood", "flood"], ["Today", "today"]];

/** Follows the reader: every chapter has a line that fills while that part of the page goes by. */
export default function ChapterHeader() {
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  const bar = useRef(null);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = window.innerHeight / 2;
      let current = 0;
      CHAPTERS.forEach(([, id], index) => {
        const box = document.getElementById(id)?.getBoundingClientRect();
        if (!box) return;
        const done = Math.min(1, Math.max(0, (line - box.top) / box.height));
        if (done > 0) current = index;
        // Written straight to the style, so scrolling does not render React.
        bar.current?.querySelectorAll(`[data-line="${index}"]`).forEach((el) => { el.style.transform = `scaleX(${done})`; });
      });
      setAt(current);
    };
    const queue = () => { frame ||= requestAnimationFrame(read); };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", queue); window.removeEventListener("resize", queue); };
  }, []);

  const fill = (index) => <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-border"><span data-line={index} style={{ transform: "scaleX(0)" }} className="block h-full origin-left bg-primary" /></span>;
  return (
    <header ref={bar} className="sticky top-0 z-30 bg-background text-foreground">
      <div className="mx-auto grid max-w-7xl items-stretch max-md:grid-cols-[1fr_auto] md:grid-cols-[13rem_1fr] md:px-6">
        <a href="#top" className="flex h-16 items-center font-serif text-xl focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary max-md:hidden">The Long Read</a>
        <nav aria-label="Chapters" className="grid grid-cols-4 gap-2 max-md:hidden">
          {CHAPTERS.map(([label, id], index) => <a key={id} href={`#${id}`} aria-current={index === at ? "location" : undefined} className={`relative flex items-center px-1 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary ${index === at ? "font-semibold" : "hover:underline hover:underline-offset-4"}`}>{label}{fill(index)}</a>)}
        </nav>
        <p className="relative flex h-14 items-center px-4 font-semibold md:hidden">{CHAPTERS[at][0]}</p>
        <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className="flex h-14 cursor-pointer items-center gap-2 px-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary md:hidden"><List size={19} aria-hidden="true" />{at + 1} of {CHAPTERS.length}</button>
        <div className="col-span-2 grid grid-cols-4 gap-1 md:hidden">{CHAPTERS.map(([, id], index) => <span key={id} className="relative h-1">{fill(index)}</span>)}</div>
      </div>
      <Drawer isOpen={open} onClose={() => setOpen(false)} position="bottom" size="auto" ariaLabel="Chapters" panelClassName="rounded-t-2xl bg-background text-foreground shadow-none">
        <nav aria-label="All chapters" className="px-5 pb-8 pt-5">
          <h2 className="font-serif text-xl">The Long Read</h2>
          <ol className="mt-3">{CHAPTERS.map(([label, id], index) => <li key={id} className="border-t border-border"><a href={`#${id}`} onClick={() => setOpen(false)} aria-current={index === at ? "location" : undefined} className={`flex h-14 items-center justify-between text-lg focus-visible:outline-2 focus-visible:outline-primary ${index === at ? "font-semibold" : ""}`}>{label}{index === at && <span className="text-sm font-normal text-secondary">You are here</span>}</a></li>)}</ol>
        </nav>
      </Drawer>
    </header>
  );
}
