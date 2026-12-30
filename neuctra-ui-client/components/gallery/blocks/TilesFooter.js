"use client";

import { useState } from "react";
import { ArrowUp, ArrowUpRight, Check, Copy } from "lucide-react";

const LINKS = [["Buildings", "#buildings"], ["Gardens", "#gardens"], ["Competitions", "#competitions"], ["Studio", "#studio"], ["Lectures", "#lectures"], ["Jobs", "#jobs"]];
const tile = "rounded-2xl p-5 sm:p-6";

/** Uneven tiles that lock together: links, a photo, the address to copy and the way back up. */
export default function TilesFooter() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText("studio@example.com"); setCopied(true); } catch { window.location.href = "mailto:studio@example.com"; }
  };
  return (
    <footer className="bg-background p-3 text-foreground">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-[15rem_15rem]">
        <nav aria-label="Footer" className={`${tile} bg-muted sm:col-span-2`}><ul className="grid h-full grid-cols-2 content-between text-xl font-medium">{LINKS.map(([label, href]) => <li key={href}><a href={href} className="group inline-flex items-center gap-1 rounded py-2 focus-visible:outline-2 focus-visible:outline-primary sm:py-3">{label}<ArrowUpRight size={18} aria-hidden="true" className="-translate-x-1 translate-y-1 opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:transition-none" /></a></li>)}</ul></nav>
        <figure className="group relative min-h-72 overflow-hidden rounded-2xl lg:row-span-2"><img src="/gallery/photos/home-stairs.webp" alt="A staircase in one of our houses" width={800} height={1200} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-1000 group-hover:scale-105 motion-reduce:transform-none" /><figcaption className="absolute inset-x-3 bottom-3 rounded-lg bg-background px-4 py-3 font-medium text-foreground">Stair House, 2025</figcaption></figure>
        <button type="button" onClick={copy} className={`${tile} group flex min-h-44 cursor-pointer flex-col justify-between bg-primary text-left text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`}>
          {copied ? <Check size={26} aria-hidden="true" /> : <Copy size={26} aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-y-1 motion-reduce:transform-none" />}
          <span className="text-xl font-semibold"><span aria-live="polite" className="block text-base font-normal">{copied ? "Copied" : "Copy our address"}</span>studio@example.com</span>
        </button>
        <p className={`${tile} flex min-h-44 items-end bg-foreground text-[clamp(3rem,7.4vw,5.9rem)] font-semibold leading-[0.8] tracking-[-0.07em] text-background max-sm:text-[17.5vw] sm:max-lg:col-span-2 lg:col-span-2`}>Overhang</p>
        <a href="#top" className={`${tile} group flex min-h-32 items-end justify-between border-2 border-foreground text-xl font-semibold transition-colors duration-300 hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:max-lg:col-span-2`}>To the top<ArrowUp size={30} aria-hidden="true" className="transition-transform duration-500 group-hover:-translate-y-2 motion-reduce:transform-none" /></a>
      </div>
    </footer>
  );
}
