"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";

const REASONS = [
  { reason: "Something hurts", title: "Come today", text: "We keep four visits open every morning for pain. Call before ten and you are seen the same day.", minutes: "30 minutes", cost: "$60, taken off any treatment", photo: "/gallery/photos/xray-tablet.webp", alt: "Gloved hands pointing at a dental scan on a tablet" },
  { reason: "Just a check-up", title: "Half an hour, twice a year", text: "A look, a clean and a plain answer about what can wait.", minutes: "30 minutes", cost: "$85", photo: "/gallery/photos/dentist-explains.webp", alt: "A dentist holds a small mirror and talks to his patient" },
  { reason: "It is for my child", title: "The first visit is a ride in the chair", text: "No tools the first time. They count their teeth, you ask your questions.", minutes: "20 minutes", cost: "Free under six", photo: "/gallery/photos/boy-brushing.webp", alt: "A laughing boy brushes his teeth" },
  { reason: "I am nervous", title: "You hold the stop button", text: "Raise a hand and we stop. Longer visits, one dentist, and no surprises.", minutes: "45 minutes", cost: "$85, no extra charge", photo: "/gallery/photos/dentist-visit.webp", alt: "A dentist turns the lamp for a young man in the chair" },
];

/** onPick(reason) is optional: a page can use it to fill in its booking form. */
export default function ReasonPicker({ onPick }) {
  const [chosen, setChosen] = useState(0);
  const { reason, title, text, minutes, cost } = REASONS[chosen];
  return (
    <section id="visit" className="mx-auto max-w-7xl scroll-mt-17 px-4 py-3 text-foreground sm:px-6 sm:py-8 flex min-h-[clamp(36rem,calc(100svh-4.25rem),56rem)] flex-col">
      <h2 className="text-balance text-4xl font-semibold leading-[1.04] tracking-tight sm:text-6xl">What brings you in?</h2>
      <div className="mt-5 grid flex-1 grid-rows-[auto_1fr_auto] gap-2 sm:mt-8 sm:gap-3 lg:grid-cols-[1fr_1.15fr_1fr] lg:grid-rows-1">
        <div role="group" aria-label="Reason for your visit" className="grid gap-2 max-lg:grid-cols-2">
          {REASONS.map((item, index) => <button key={item.reason} type="button" aria-pressed={index === chosen} onClick={() => setChosen(index)} className={`flex min-h-14 cursor-pointer items-center justify-between gap-2 rounded-2xl px-4 text-left leading-5 sm:rounded-3xl sm:px-6 sm:text-xl font-semibold tracking-tight transition-colors duration-300 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary ${index === chosen ? "bg-primary text-primary-foreground" : "bg-muted hover:text-primary"}`}><span>{item.reason}</span><ArrowRight size={20} aria-hidden="true" className={`shrink-0 transition-transform duration-300 motion-reduce:transition-none ${index === chosen ? "" : "-rotate-45"}`} /></button>)}
        </div>
        <div className="relative min-h-24 overflow-hidden rounded-3xl bg-muted">
          {REASONS.map((item, index) => <img key={item.photo} src={item.photo} alt={index === chosen ? item.alt : ""} width={1000} height={700} loading="lazy" className={`absolute inset-0 size-full object-cover transition-[clip-path] duration-700 ease-out motion-reduce:transition-none ${index === chosen ? "z-10 [clip-path:inset(0_0_0_0)]" : index < chosen ? "[clip-path:inset(0_0_100%_0)]" : "[clip-path:inset(100%_0_0_0)]"}`} />)}
        </div>
        <div aria-live="polite" className="flex flex-col justify-between gap-3 rounded-3xl bg-foreground p-5 text-background sm:p-7">
          <div><h3 className="text-balance text-2xl font-semibold leading-tight sm:text-3xl tracking-tight">{title}</h3><p className="mt-2 leading-6 sm:mt-4 sm:text-lg sm:leading-7">{text}</p></div>
          <div>
            <p className="font-semibold sm:text-lg">{minutes}</p><p className="font-semibold sm:text-lg">{cost}</p>
            <a href="#book" onClick={() => onPick?.(reason)} className="mt-3 flex min-h-12 sm:mt-5 items-center justify-center rounded-full bg-background px-6 font-semibold text-foreground focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-background">Book this visit</a>
          </div>
        </div>
      </div>
    </section>
  );
}
