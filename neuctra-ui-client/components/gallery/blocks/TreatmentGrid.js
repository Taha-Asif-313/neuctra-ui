"use client";

import { useState } from "react";
import { ToggleGroup } from "@neuctra/ui";

const GROUPS = ["Everything", "Keep healthy", "Repair", "Look"];
const TREATMENTS = [
  { group: "Keep healthy", title: "Check-up and clean", text: "We look, clean and polish, then show you the photos.", time: "30 min", from: "$85", photo: "/gallery/photos/dentist-mask.webp", alt: "A dentist in a mask looks at his patient" },
  { group: "Repair", title: "White fillings", text: "Matched to your tooth, done in one visit.", time: "40 min", from: "$140", photo: "/gallery/photos/blue-chair.webp", alt: "A treatment room with a blue chair" },
  { group: "Look", title: "Clear aligners", text: "Straighter teeth with trays you take out to eat.", time: "6 to 14 months", from: "$2,400", photo: "/gallery/photos/aligner-hand.webp", alt: "A hand holds up a clear aligner" },
  { group: "Repair", title: "Implants", text: "A new root and a new tooth, planned on a 3D scan.", time: "3 to 6 months", from: "$1,900", photo: "/gallery/photos/tooth-model.webp", alt: "A model that shows an implant between two teeth" },
  { group: "Look", title: "Whitening", text: "Trays made for you, used at home for two weeks.", time: "2 visits", from: "$260", photo: "/gallery/photos/man-smile-close.webp", alt: "A young man with a wide, white smile" },
  { group: "Keep healthy", title: "Gum care", text: "A deep clean in two halves, with a check after six weeks.", time: "2 x 45 min", from: "$190", photo: "/gallery/photos/dentist-lamp.webp", alt: "A dentist adjusts the lamp above a patient" },
];

export default function TreatmentGrid() {
  const [group, setGroup] = useState(GROUPS[0]);
  const shown = group === GROUPS[0] ? TREATMENTS : TREATMENTS.filter((item) => item.group === group);
  return (
    <section id="treatments" className="mx-auto max-w-7xl scroll-mt-17 px-4 py-3 text-foreground sm:px-6 sm:py-8 flex min-h-[clamp(36rem,calc(100svh-4.25rem),56rem)] flex-col">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-balance text-3xl font-semibold leading-[1.04] tracking-tight sm:text-5xl">Treatments, with the price on them</h2>
        <ToggleGroup aria-label="Kind of treatment" value={group} onChange={(value) => value && setGroup(value)} options={GROUPS.map((value) => ({ value, label: value }))} className="flex-wrap rounded-3xl border-0 bg-muted p-1" itemClassName="rounded-full border-0 px-4 font-medium text-foreground! aria-pressed:bg-foreground! aria-pressed:text-background!" />
      </div>
      <ul className="mt-5 sm:mt-8 flex flex-1 snap-x snap-mandatory gap-3 overflow-x-auto [scrollbar-width:none] max-md:-mx-4 max-md:px-4 sm:max-md:-mx-6 sm:max-md:px-6 md:grid auto-rows-fr md:grid-cols-2 lg:grid-cols-3">
        {shown.map(({ title, text, time, from, photo, alt }) => (
          <li key={title} className="group flex flex-col gap-2 rounded-3xl bg-muted p-2 md:min-h-48 md:flex-row max-md:w-[84%] max-md:shrink-0 max-md:snap-center">
            <div className="relative min-h-40 flex-1 overflow-hidden rounded-2xl"><img src={photo} alt={alt} width={1000} height={667} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transform-none" /></div>
            <div className="flex flex-1 flex-col p-3 max-md:flex-none">
              <h3 className="text-xl font-semibold leading-tight tracking-tight">{title}</h3>
              <p className="mt-1.5 flex-1 leading-6 text-secondary">{text}</p>
              <p className="mt-3 text-sm font-medium">{time}</p>
              <p className="whitespace-nowrap"><span className="text-sm">from </span><span className="text-lg font-semibold">{from}</span></p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
