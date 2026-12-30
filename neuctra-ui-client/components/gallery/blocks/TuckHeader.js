"use client";

import { useEffect, useState } from "react";
import { Drawer, IconButton } from "@neuctra/ui";
import { Menu, X } from "lucide-react";

const LINKS = [["Walks", "#walks"], ["Huts", "#huts"], ["Guides", "#guides"], ["Weather", "#weather"]];

/** Clear over the photo, gone while you read down, back in solid colour the moment you scroll up. */
export default function TuckHeader() {
  const [state, setState] = useState("top"); // "top", "hidden" or "back"
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 60) setState("top");
      else if (Math.abs(y - last) > 6) setState(y > last ? "hidden" : "back");
      if (Math.abs(y - last) > 6 || y < 60) last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const top = state === "top";
  return (
    <>
      {/* Focus brings it back too, for people who use the keyboard. */}
      <header className={`fixed inset-x-0 top-0 z-30 transition-[transform,background-color,color] duration-400 ease-out focus-within:translate-y-0 motion-reduce:transition-none ${top ? "text-white" : "border-b border-border bg-background text-foreground"} ${state === "hidden" ? "-translate-y-full" : ""}`}>
        <div className={`mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 transition-[height] duration-400 motion-reduce:transition-none sm:px-6 ${top ? "h-24" : "h-16"}`}>
          <a href="#top" className="flex items-center gap-3 text-xl font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"><svg viewBox="0 0 36 24" width="36" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" aria-hidden="true"><path d="m2 22 11-18 7 11 4-6 10 13Z" /></svg>Fellside</a>
          <nav aria-label="Main" className="ml-auto hidden gap-8 font-medium md:flex">{LINKS.map(([label, href]) => <a key={href} href={href} className="py-3 decoration-2 underline-offset-8 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current">{label}</a>)}</nav>
          <a href="#plan" className={`inline-flex h-11 items-center rounded-lg px-5 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current max-md:hidden ${top ? "bg-white text-black hover:bg-black hover:text-white" : "bg-primary text-primary-foreground hover:bg-foreground hover:text-background"}`}>Plan a walk</a>
          <IconButton size="md" variant="ghost" className="text-current hover:bg-current/15 hover:text-current md:hidden" aria-label="Open menu" onClick={() => setOpen(true)} icon={<Menu size={24} aria-hidden="true" />} />
        </div>
      </header>
      {/* Outside the header: a moved parent would trap the panel inside the bar. */}
      <Drawer isOpen={open} onClose={() => setOpen(false)} position="top" size="100dvh" ariaLabel="Menu" panelClassName="border-0 bg-black text-white shadow-none">
        <div className="relative flex h-full flex-col justify-end p-4">
          <img src="/gallery/photos/peaks.webp" alt="" width={800} height={1200} className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/10" />
          <IconButton size="md" variant="ghost" className="absolute right-4 top-6 bg-black text-white hover:bg-white hover:text-black" aria-label="Close menu" onClick={() => setOpen(false)} icon={<X size={24} aria-hidden="true" />} />
          <nav aria-label="Phone" className="relative">{LINKS.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)} className="block border-t border-white/50 py-3.5 text-4xl font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-white">{label}</a>)}</nav>
          <a href="#plan" onClick={() => setOpen(false)} className="relative mt-3 grid h-14 place-items-center rounded-lg bg-white text-lg font-semibold text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Plan a walk</a>
        </div>
      </Drawer>
    </>
  );
}
