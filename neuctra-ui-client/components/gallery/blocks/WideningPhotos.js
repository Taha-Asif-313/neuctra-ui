"use client";

import { useState } from "react";

const SERVICES = [
  { title: "Set up with you", text: "One 30-minute call. We add your sites, write the first checks and ring your phone as a test.", photo: "/gallery/photos/pair-debug.webp", alt: "Two people looking at code on a monitor together" },
  { title: "Move from another tool", text: "Send us your old list of checks. We bring it over and run both side by side for a week.", photo: "/gallery/photos/laptop-hands.webp", alt: "Hands typing on a laptop by a window" },
  { title: "Review a bad night", text: "After a long outage we go through the timeline together and write the notes for your team.", photo: "/gallery/photos/sticky-notes.webp", alt: "A team placing sticky notes on a white wall" },
  { title: "Watch private servers", text: "A small agent checks machines that are not on the public internet, from inside your network.", photo: "/gallery/photos/server-rack.webp", alt: "Server racks with yellow cables" },
];

/** On a wide screen one photo is open at a time. On a phone they are all open, one below the other. */
export default function WideningPhotos() {
  const [open, setOpen] = useState(0);
  return (
    <section id="services" className="mx-auto max-w-7xl px-4 py-16 text-foreground sm:px-6 sm:py-20">
      <h2 className="max-w-3xl text-balance text-4xl font-bold leading-[1.02] tracking-tight sm:text-6xl">There are people behind it</h2>
      <ul className="mt-10 flex flex-col gap-3 lg:h-[32rem] lg:flex-row">
        {SERVICES.map((service, index) => (
          <li key={service.title} className={`relative min-h-80 overflow-hidden rounded-3xl transition-[flex-grow] duration-700 ease-out motion-reduce:transition-none lg:min-h-0 lg:basis-0 ${open === index ? "lg:grow-[3.2]" : "lg:grow"}`}>
            <img src={service.photo} alt={service.alt} width={1000} height={667} loading="lazy" className="absolute inset-0 size-full object-cover" />
            <button type="button" aria-expanded={open === index} aria-label={service.title} onClick={() => setOpen(index)} onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(index)} onFocus={() => setOpen(index)} className="absolute inset-0 hidden cursor-pointer rounded-3xl focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-primary lg:block" />
            <div className="pointer-events-none absolute inset-x-3 bottom-3 rounded-2xl bg-background p-5">
              <h3 className="text-xl font-bold leading-tight tracking-tight">{service.title}</h3>
              <div className={`grid transition-[grid-template-rows] duration-500 motion-reduce:transition-none ${open === index ? "lg:grid-rows-[1fr]" : "lg:grid-rows-[0fr]"}`}><div className="min-h-0 overflow-hidden"><p className="max-w-md pt-2 leading-7 text-secondary lg:w-[19rem]">{service.text}</p></div></div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
