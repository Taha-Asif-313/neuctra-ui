"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";

const WORK = [
  { name: "Tidal", what: "Identity for a swimming club", year: 2026, href: "#tidal", photo: "/gallery/photos/swim.webp", alt: "A swimmer at full stretch in a blue pool lane" },
  { name: "Kettle", what: "Packaging for a tea maker", year: 2025, href: "#kettle", photo: "/gallery/photos/tea.webp", alt: "A white cup of milky tea with two biscuits" },
  { name: "Night Bus", what: "Wayfinding for a city", year: 2025, href: "#night-bus", photo: "/gallery/photos/bus.webp", alt: "A coach with its lights on at dusk, mountains behind" },
  { name: "Common Ground", what: "Website for an allotment", year: 2024, href: "#common-ground", photo: "/gallery/photos/garden.webp", alt: "A trowel in dark potting soil" },
];

export default function ProjectIndex() {
  const [active, setActive] = useState(0);
  return (
    <section id="work" aria-label="Work" className="scroll-mt-4 border-t border-border bg-background text-foreground">
      <h2 className="sr-only">Work</h2>
      <div className="grid lg:grid-cols-[1fr_1.1fr]">
        <ul>
          {WORK.map(({ name, what, year, href, photo, alt }, index) => (
            <li key={name} className="border-b border-border">
              <a href={href} onFocus={() => setActive(index)} onPointerEnter={() => setActive(index)} aria-current={active === index || undefined} className="group flex items-end justify-between gap-4 px-5 py-8 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary aria-[current=true]:text-primary sm:px-8 sm:py-10">
                <span><span className="block text-4xl font-semibold tracking-tight sm:text-6xl">{name}</span><span className="mt-2 block text-foreground">{what}</span></span><span className="flex items-center gap-2 tabular-nums">{year}<ArrowUpRight size={18} aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
              </a>
              {/* Phones have no hover, so each project carries its own picture. */}
              <img src={photo} alt={alt} width={1200} height={800} loading="lazy" className="aspect-[4/3] w-full object-cover lg:hidden" />
            </li>
          ))}
        </ul>
        <div aria-hidden="true" className="relative hidden overflow-hidden border-l border-border bg-primary lg:block">
          {WORK.map(({ name, photo }, index) => <img key={name} src={photo} alt="" width={1200} height={800} loading="lazy" className={`absolute inset-0 size-full object-cover transition-all duration-700 motion-reduce:transition-none ${active === index ? "" : "scale-105 opacity-0"}`} />)}
        </div>
      </div>
    </section>
  );
}
