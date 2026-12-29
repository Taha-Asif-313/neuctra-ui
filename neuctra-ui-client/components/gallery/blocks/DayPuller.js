"use client";

import { useState } from "react";
import { Slider } from "@neuctra/ui";

// hour: from when this moment shows, on a 24-hour clock.
const DAY = [
  { hour: 7, title: "Row out", text: "The blue boat is by the steps. Take it, bring it back.", photo: "/gallery/photos/hotel-boat.webp", alt: "A man rowing a blue boat over a calm sea" },
  { hour: 9, title: "Breakfast by the window", text: "Bread from the village, eggs how you like them. Until eleven.", photo: "/gallery/photos/hotel-pastries.webp", alt: "Croissants, biscuits, oranges and a coffee on a cloth" },
  { hour: 13, title: "Lunch on the terrace", text: "Soup, fish, something cold. The top table has the shade.", photo: "/gallery/photos/hotel-terrace.webp", alt: "White terraces with small round tables high above the sea" },
  { hour: 16, title: "Sauna, then the sea", text: "Hot at four every day. The ladder into the water is ten steps away.", photo: "/gallery/photos/hotel-sauna.webp", alt: "A wooden bucket on the bench of a bright sauna" },
  { hour: 19, title: "The light goes", text: "Nothing to do. That is why most people come.", photo: "/gallery/photos/hotel-dusk.webp", alt: "Evening light between dark clouds over the sea" },
  { hour: 21, title: "By the fire", text: "Board games, warm drinks and a fire until midnight.", photo: "/gallery/photos/hotel-lounge.webp", alt: "Leather sofas along a wall with an open fire" },
];
const CSS = `
@media (prefers-reduced-motion: no-preference) { .day-photo { animation: day-photo .8s cubic-bezier(.22,1,.36,1) both; } .day-words { animation: day-words .4s ease-out both; } }
@keyframes day-photo { from { clip-path: inset(0 0 0 100%); } to { clip-path: inset(0); } }
@keyframes day-words { from { opacity: 0; transform: translateY(14px); } }`;

export default function DayPuller() {
  const [hour, setHour] = useState(DAY[0].hour);
  const now = DAY.findLastIndex((moment) => hour >= moment.hour);
  const { title, text, photo, alt } = DAY[now];
  return (
    <section className="mx-auto max-w-7xl px-3 py-16 sm:px-6 sm:py-20">
      <style>{CSS}</style>
      <div className="grid gap-3 rounded-3xl bg-foreground p-3 text-background lg:grid-cols-[1fr_1.25fr]">
        <div className="flex flex-col justify-between gap-8 p-3 sm:p-7">
          <h2 className="text-4xl font-semibold leading-none tracking-[-0.045em] sm:text-6xl">What time is it?</h2>
          <div>
            <p aria-hidden="true" className="text-8xl font-semibold leading-[0.8] tracking-[-0.07em] tabular-nums sm:text-9xl">{hour}:00</p>
            <div aria-live="polite" className="mt-7 min-h-28"><div key={now} className="day-words"><h3 className="text-2xl font-semibold tracking-tight">{title}</h3><p className="mt-1 max-w-md text-lg leading-7">{text}</p></div></div>
          </div>
          <div className="rounded-2xl bg-background p-5 text-foreground"><Slider label="Pull through the day" min={DAY[0].hour} max={23} step={1} value={hour} onChange={setHour} size="lg" formatValue={(value) => `${value}:00`} /></div>
        </div>
        <div className="relative h-80 overflow-hidden rounded-2xl bg-background/15 lg:h-[38rem]"><img key={now} src={photo} alt={alt} width={1280} height={853} loading="lazy" className="day-photo absolute inset-0 size-full object-cover" /></div>
      </div>
    </section>
  );
}
