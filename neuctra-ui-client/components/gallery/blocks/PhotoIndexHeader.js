"use client";

import { useState } from "react";
import { Drawer } from "@neuctra/ui";

const PAGES = [
  { label: "Houses", href: "#houses", photo: "home-view", note: "Fourteen built since 2016" },
  { label: "Interiors", href: "#interiors", photo: "home-stairs", note: "Stairs, kitchens, one library" },
  { label: "Barns", href: "#barns", photo: "win-barn", note: "Old frames with new rooms inside" },
  { label: "Office", href: "#office", photo: "studio-measure", note: "Five people above a bakery" },
  { label: "Contact", href: "#contact", photo: "home-arches", note: "Visits on Thursdays" },
];

/** A quiet bar with one word. The menu fills the screen, and each line brings its own photo. */
export default function PhotoIndexHeader() {
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState(0);
  const go = () => setOpen(false);
  return (
    <header className="sticky top-0 z-30 bg-background text-foreground">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8">
        <a href="#top" className="text-xl font-medium tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">Tarn & Weir</a>
        <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className="group flex h-11 cursor-pointer items-center gap-3 text-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          Menu<span aria-hidden="true" className="grid w-9 gap-1.5"><span className="h-0.5 bg-foreground" /><span className="h-0.5 origin-right scale-x-60 bg-foreground transition-transform duration-500 group-hover:scale-x-100 motion-reduce:transition-none" /></span>
        </button>
      </div>
      <Drawer isOpen={open} onClose={go} position="top" size="100dvh" ariaLabel="Menu" panelClassName="border-0 bg-foreground text-background shadow-none">
        <div className="mx-auto flex h-full w-full max-w-7xl flex-col px-5 pb-5 sm:px-8 sm:pb-8">
          <div className="flex h-18 shrink-0 items-center justify-between"><span className="text-xl font-medium tracking-tight">Tarn & Weir</span><button type="button" onClick={go} className="h-11 cursor-pointer px-1 text-lg focus-visible:outline-2 focus-visible:outline-background">Close</button></div>
          <div className="grid min-h-0 flex-1 gap-8 max-lg:grid-rows-[auto_minmax(0,1fr)] lg:grid-cols-[1.15fr_1fr]">
            <nav aria-label="Main" className="flex flex-col justify-center">
              {PAGES.map(({ label, href, note }, index) => (
                <a key={href} href={href} onClick={go} onPointerEnter={() => setOn(index)} onFocus={() => setOn(index)} className="group border-b border-background/30 py-2 focus-visible:outline-2 focus-visible:outline-background sm:py-3">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-6"><span className={`text-[clamp(2.25rem,min(8vw,10svh),5.5rem)] font-medium leading-none tracking-[-0.05em] transition-transform duration-500 ease-[cubic-bezier(.3,1,.3,1)] motion-reduce:transition-none ${index === on ? "lg:translate-x-6" : ""}`}>{label}</span><span className={`text-base transition-opacity duration-300 max-lg:hidden ${index === on ? "" : "opacity-0"}`}>{note}</span></span>
                </a>
              ))}
            </nav>
            <div className="relative min-h-0 overflow-hidden">
              {PAGES.map(({ photo }, index) => <img key={photo} src={`/gallery/photos/${photo}.webp`} alt="" width={1200} height={900} loading="lazy" style={{ clipPath: index === on ? "inset(0)" : index < on ? "inset(0 0 100% 0)" : "inset(100% 0 0 0)" }} className="absolute inset-0 size-full object-cover transition-[clip-path] duration-700 ease-[cubic-bezier(.7,0,.15,1)] motion-reduce:transition-none" />)}
            </div>
          </div>
        </div>
      </Drawer>
    </header>
  );
}
