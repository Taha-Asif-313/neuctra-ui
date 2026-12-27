"use client";

import { useState } from "react";
import { Check, Plus } from "lucide-react";

const WISHES = [
  { ask: "Stop when I raise my hand", card: "Stops at once when a hand goes up" },
  { ask: "Numb the gum before the needle", card: "Numbing gel first, wait two minutes" },
  { ask: "My own music", card: "Brings headphones" },
  { ask: "Tell me every step", card: "Say what comes next, every time" },
  { ask: "Do not tell me anything", card: "Works quietly, no details" },
  { ask: "A break every ten minutes", card: "Pause every ten minutes" },
  { ask: "Someone with me in the room", card: "A second chair by the window" },
];

export default function ComfortCard() {
  const [chosen, setChosen] = useState([0, 2]);
  const toggle = (index) => setChosen(chosen.includes(index) ? chosen.filter((other) => other !== index) : [...chosen, index]);
  return (
    <section className="mx-auto max-w-7xl px-4 py-3 text-foreground sm:px-6 sm:py-8 flex min-h-[clamp(36rem,calc(100svh-4.25rem),56rem)] flex-col">
      <div className="grid flex-1 grid-rows-[auto_1fr] gap-5 lg:grid-cols-[1.2fr_1fr] lg:grid-rows-1 lg:gap-14">
        <div className="self-center">
          <h2 className="text-balance text-4xl font-semibold leading-[1.04] tracking-tight sm:text-6xl">Nervous? Tell us once.</h2>
          <p className="mt-2 max-w-lg text-sm leading-5 sm:mt-5 sm:text-lg sm:leading-8 text-secondary">Pick what helps. It goes on your card, and everyone reads it before you walk in.</p>
          <div role="group" aria-label="What helps you" className="mt-3 flex flex-wrap gap-1.5 sm:mt-8 sm:gap-2">
            {WISHES.map(({ ask }, index) => {
              const on = chosen.includes(index);
              return <button key={ask} type="button" aria-pressed={on} onClick={() => toggle(index)} className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-3.5 text-left text-sm sm:min-h-13 sm:gap-3 sm:px-5 sm:text-base font-medium transition-colors duration-300 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary ${on ? "bg-foreground text-background" : "bg-muted hover:text-primary"}`}>{on ? <Check size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}<span>{ask}</span></button>;
            })}
          </div>
        </div>
        <div className="relative flex min-h-36 flex-col justify-end overflow-hidden rounded-3xl bg-muted p-3 sm:p-4">
          <img src="/gallery/photos/held-hands.webp" alt="One person holding another person's hand" width={1000} height={667} loading="lazy" className="absolute inset-0 size-full object-cover" />
          <div aria-live="polite" className="relative rounded-2xl bg-background p-4 sm:p-6">
            <h3 className="font-semibold sm:text-xl tracking-tight">Your card</h3>
            <ul>
              {WISHES.map(({ card }, index) => <li key={card} aria-hidden={!chosen.includes(index)} className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out motion-reduce:transition-none ${chosen.includes(index) ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0"}`}><span className="overflow-hidden"><span className="mt-1 block text-sm font-medium sm:mt-2 sm:rounded-xl sm:bg-muted sm:px-4 sm:py-2.5 sm:text-base">{card}</span></span></li>)}
            </ul>
            {!chosen.length && <p className="mt-3 text-secondary">Nothing yet. That is fine too.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
