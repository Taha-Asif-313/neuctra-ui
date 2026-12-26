"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";

const THEME =
  "[--primary:#c2255c] [--color-primary:#c2255c] [--color-primary-foreground:#fff] [--color-background:#f6f4f1] [--color-border:#d9d4cc] dark:[--primary:#ff7aa8] dark:[--color-primary:#ff7aa8] dark:[--color-primary-foreground:#26040f] dark:[--color-background:#0e0c0d] dark:[--color-border:#322b2e]";

const WORK = [
  { name: "Tidal", what: "Identity for a swimming club", year: 2026, photo: "swim", alt: "A swimmer at full stretch in a blue pool lane" },
  { name: "Kettle", what: "Packaging for a tea maker", year: 2025, photo: "tea", alt: "A white cup of milky tea with two biscuits" },
  { name: "Night Bus", what: "Wayfinding for a city", year: 2025, photo: "bus", alt: "A coach with its lights on at dusk, mountains behind" },
  { name: "Common Ground", what: "Website for an allotment", year: 2024, photo: "garden", alt: "A trowel in dark potting soil" },
];
const HOW = [["Listen", "One week. We talk to the people who will use it."], ["Draw", "Two weeks. Three routes on paper, one chosen together."], ["Make", "As long as it needs. You see it every Friday."]];

export default function Studio() {
  const [active, setActive] = useState(0);
  return (
    <div className={`${THEME} bg-background text-foreground selection:bg-primary selection:text-primary-foreground`}>
      <header className="flex items-center justify-between px-5 py-5 sm:px-8"><a href="#top" className="font-semibold">Northfold</a><nav aria-label="Main" className="flex gap-6 text-sm"><a href="#work" className="hover:text-primary">Work</a><a href="#how" className="hover:text-primary">How</a><a href="#contact" className="hover:text-primary">Contact</a></nav></header>

      <main id="top">
        <h1 className="px-5 pb-16 pt-14 text-[15.5vw] font-semibold leading-[0.82] tracking-[-0.06em] sm:px-8 sm:pt-20">We draw<br /><span className="ml-[0.9em] text-primary">fewer</span> things.</h1>
        <p className="ml-auto max-w-md px-5 pb-24 text-xl leading-8 sm:px-8">A two-person design studio. Four projects a year, start to finish, by the people you meet on day one.</p>

        <section id="work" aria-labelledby="work-title" className="scroll-mt-4 border-t border-border">
          <h2 id="work-title" className="sr-only">Work</h2>
          <div className="grid lg:grid-cols-[1fr_1.1fr]">
            <ul>
              {WORK.map((item, index) => (
                <li key={item.name} className="border-b border-border">
                  <a href={`#${item.name.toLowerCase().replaceAll(" ", "-")}`} onFocus={() => setActive(index)} onPointerEnter={() => setActive(index)} aria-current={active === index || undefined} className="group flex items-end justify-between gap-4 px-5 py-8 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary aria-[current=true]:text-primary sm:px-8 sm:py-10">
                    <span><span className="block text-4xl font-semibold tracking-tight sm:text-6xl">{item.name}</span><span className="mt-2 block text-foreground">{item.what}</span></span><span className="flex items-center gap-2 tabular-nums">{item.year}<ArrowUpRight size={18} aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
                  </a>
                  {/* Phones have no hover, so each project carries its own picture. */}
                  <img src={`/gallery/photos/${item.photo}.webp`} alt={item.alt} width={1200} height={800} loading="lazy" className="aspect-[4/3] w-full object-cover lg:hidden" />
                </li>
              ))}
            </ul>
            <div aria-hidden="true" className="relative hidden overflow-hidden border-l border-border bg-primary text-primary-foreground lg:block">
              {WORK.map((item, index) => <img key={item.name} src={`/gallery/photos/${item.photo}.webp`} alt="" width={1200} height={800} loading="lazy" className={`absolute inset-0 size-full object-cover transition-all duration-700 motion-reduce:transition-none ${active === index ? "" : "scale-105 opacity-0"}`} />)}
            </div>
          </div>
        </section>

        <section id="how" className="scroll-mt-4 px-5 py-24 sm:px-8 lg:py-36">
          <h2 className="text-4xl font-semibold tracking-tight sm:text-6xl">How a year goes</h2>
          <ol className="mt-14">{HOW.map(([title, text], index) => <li key={title} style={{ "--indent": `${index * 22}%` }} className="border-t border-border py-7 lg:ml-(--indent)"><h3 className="text-2xl font-medium">{title}</h3><p className="mt-2 max-w-sm leading-7 text-secondary">{text}</p></li>)}</ol>
        </section>
      </main>

      <footer id="contact" className="bg-foreground px-5 py-20 text-background sm:px-8"><p className="max-w-md text-lg">Two places are left for autumn.</p><a href="mailto:hello@example.com" className="mt-6 inline-block break-all text-[8.5vw] font-semibold leading-none tracking-tight underline decoration-2 underline-offset-8 transition-colors hover:decoration-primary">hello@example.com</a></footer>
    </div>
  );
}
