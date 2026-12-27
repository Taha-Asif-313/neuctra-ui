"use client";

import { useState } from "react";
import { Slider, ToggleGroup } from "@neuctra/ui";
import { ArrowRight } from "lucide-react";

const SCREENS = [["Perfect", 1], ["Scratched", 0.75], ["Cracked", 0.4]];
const START = 320; // dollars for a perfect one-year-old phone

// The controls use the ink colour, so they stay readable whatever the brand colour is.
export default function TradeIn() {
  const [age, setAge] = useState(2);
  const [screen, setScreen] = useState("Scratched");
  const worth = Math.max(15, Math.round((START * 0.72 ** (age - 1) * SCREENS.find(([name]) => name === screen)[1]) / 5) * 5);
  return (
    <section id="trade" className="@container scroll-mt-18 px-3 py-6 sm:px-5">
      <div className="grid gap-3 @4xl:grid-cols-[1.15fr_1fr]">
        <div className="flex flex-col gap-8 rounded-[2.5rem] bg-muted p-6 text-foreground @4xl:p-10">
          <div><h2 className="text-4xl font-semibold leading-none tracking-[-0.04em] sm:text-6xl">The phone in your drawer is money</h2><p className="mt-4 max-w-md text-lg leading-7 text-secondary">Bring any phone that switches on. We wipe it in front of you and take the amount off your new one.</p></div>
          <div className="mt-auto grid gap-6 [--color-primary:var(--foreground)] [--primary:var(--foreground)]">
            <div className="max-w-md"><p className="mb-2 flex justify-between font-medium"><span>How old is it?</span><span>{age} {age === 1 ? "year" : "years"}</span></p><Slider aria-label="Age of your phone in years" min={1} max={7} value={age} onChange={setAge} /></div>
            <div><p className="mb-2 font-medium">And the screen?</p><ToggleGroup aria-label="Screen" value={screen} onChange={(value) => value && setScreen(value)} options={SCREENS.map(([name]) => ({ value: name, label: name }))} /></div>
          </div>
        </div>
        <div className="relative flex min-h-[27rem] flex-col justify-between overflow-hidden rounded-[2.5rem] bg-primary p-6 text-primary-foreground @4xl:p-10">
          <p aria-live="polite" className="relative z-10"><span className="block text-lg font-medium">We would give you</span><span className="block text-7xl font-semibold tabular-nums leading-none tracking-[-0.05em] sm:text-8xl">${worth}</span></p>
          {/* The drawn phone ages with the slider and cracks with the choice. */}
          <svg viewBox="0 0 120 240" aria-hidden="true" className="absolute -bottom-16 right-12 h-[18rem] origin-bottom transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none @4xl:right-16" style={{ transform: `rotate(${4 + age * 2}deg)` }}>
            <rect width="120" height="240" rx={26 - age * 2} fill="currentColor" className="transition-all duration-500 motion-reduce:transition-none" />
            <rect x="7" y={4 + age * 3} width="106" height="232" rx="14" className="fill-background transition-all duration-500 motion-reduce:transition-none" />
            <g fill="none" className="stroke-foreground" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M24 60l26 34M40 58l14 20" pathLength="1" strokeDasharray="1" strokeDashoffset={screen === "Perfect" ? 1 : 0} className="transition-[stroke-dashoffset] duration-700 motion-reduce:transition-none" />
              <path d="M113 70 82 92 90 118 60 128M82 92 58 78M90 118l18 22M60 128l-14 30M60 128 34 120" pathLength="1" strokeDasharray="1" strokeDashoffset={screen === "Cracked" ? 0 : 1} className="transition-[stroke-dashoffset] duration-1000 motion-reduce:transition-none" />
            </g>
          </svg>
          <a href="#shop" onClick={() => window.dispatchEvent(new CustomEvent("shop:show", { detail: "Phones" }))} className="group relative z-10 inline-flex min-h-14 items-center gap-2 self-start rounded-full bg-foreground px-7 font-semibold text-background focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground">Pick a new one<ArrowRight size={18} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none" /></a>
        </div>
      </div>
    </section>
  );
}
