"use client";

import { useState } from "react";
import { Avatar } from "@neuctra/ui";

// Sample quotes: replace them with real ones you have permission to use.
const QUOTES = [
  { name: "Ines Duarte", role: "Head of care, Alder Clinic", initials: "ID", photo: "/gallery/photos/clinic.webp", text: "The front desk stopped being a call centre. Patients book at midnight and we see them at nine." },
  { name: "Tom Ekberg", role: "Owner, Ekberg Cycles", initials: "TE", photo: "/gallery/photos/bike.webp", text: "I used to lose two hours a day to the phone. Now I spend them on bikes." },
  { name: "Rana Malik", role: "Studio manager, Form", initials: "RM", photo: "/gallery/photos/design.webp", text: "Deposits cut our no-shows to almost none. That paid for the year in a month." },
];

export default function QuoteSpotlight() {
  const [active, setActive] = useState(0);
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 lg:py-28">
      <h2 className="sr-only">What customers say</h2>
      <div className="grid items-center gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
      <div className="grid">
        {/* Every quote shares one grid cell, so the height never jumps. */}
        {QUOTES.map((quote, index) => (
          <blockquote key={quote.name} aria-hidden={active !== index} className={`col-start-1 row-start-1 text-balance text-3xl font-medium leading-tight tracking-tight text-foreground transition-all duration-500 motion-reduce:transition-none sm:text-4xl sm:leading-tight ${active === index ? "" : "translate-y-4 opacity-0"}`}>
            “{quote.text}”
          </blockquote>
        ))}
      </div>
      {/* A photo of the business, not of a person, unless they agreed to it. */}
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted lg:aspect-[4/5]">
        {QUOTES.map((quote, index) => <img key={quote.name} src={quote.photo} alt="" width={1200} height={800} loading="lazy" className={`absolute inset-0 size-full object-cover transition-opacity duration-500 motion-reduce:transition-none ${active === index ? "" : "opacity-0"}`} />)}
      </div>
      </div>
      <div className="mt-14 grid gap-3 border-t border-border pt-6 sm:grid-cols-3">
        {QUOTES.map((quote, index) => (
          <button key={quote.name} type="button" aria-pressed={active === index} onClick={() => setActive(index)} className="flex items-center gap-3 rounded-lg p-3 text-left transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary aria-pressed:bg-primary/10">
            <Avatar fallback={quote.initials} alt="" />
            <span>
              <span className="block font-medium text-foreground">{quote.name}</span>
              <span className="block text-sm text-secondary">{quote.role}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
