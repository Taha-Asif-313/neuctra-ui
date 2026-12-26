"use client";

import { useState } from "react";

const FEATURES = [
  { title: "Offline first", text: "Write on the train. Changes merge when you are back online, line by line.", mark: "M20 60 H70 M90 60 H140 M160 60 H220" },
  { title: "Version history", text: "Every save is kept. Step back to any hour without losing today's work.", mark: "M20 100 C70 100 70 60 120 60 S170 20 220 20 M20 100 H220" },
  { title: "Shared comments", text: "Comments stay attached to the sentence, even after the sentence moves.", mark: "M30 30 H210 V80 H110 L80 105 V80 H30Z" },
  { title: "Plain exports", text: "Your notes leave as Markdown files. No lock-in, no special reader.", mark: "M50 20 H150 L190 55 V110 H50Z M150 20 V55 H190" },
];

export default function FeatureIndex() {
  const [active, setActive] = useState(0);
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 lg:py-28">
      <h2 className="max-w-xl text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">Four promises, in plain words</h2>
      <div className="mt-12 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <ul className="border-t border-border">
          {FEATURES.map((feature, index) => (
            <li key={feature.title} className="border-b border-border">
              <button type="button" aria-expanded={active === index} onClick={() => setActive(index)} onPointerEnter={(event) => event.pointerType === "mouse" && setActive(index)} className="group w-full py-6 text-left focus-visible:outline-2 focus-visible:outline-primary">
                <span className={`block text-2xl font-medium tracking-tight transition-colors sm:text-3xl ${active === index ? "text-primary" : "text-foreground"}`}>{feature.title}</span>
                <span className={`grid transition-[grid-template-rows] duration-300 ${active === index ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <span className="overflow-hidden"><span className="block max-w-md pt-3 leading-7 text-secondary">{feature.text}</span></span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div aria-hidden="true" className="hidden place-items-center rounded-2xl border border-border bg-card p-10 lg:grid">
          <svg viewBox="0 0 240 130" className="w-full text-primary">
            {FEATURES.map((feature, index) => (
              <path key={feature.title} d={feature.mark} pathLength="1" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" strokeDashoffset={active === index ? 0 : 1} className="transition-[stroke-dashoffset,opacity] duration-700 motion-reduce:transition-none" opacity={active === index ? 1 : 0} />
            ))}
          </svg>
        </div>
      </div>
    </section>
  );
}
