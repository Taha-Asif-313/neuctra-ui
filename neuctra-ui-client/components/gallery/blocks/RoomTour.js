"use client";

import { useState } from "react";
import { IconButton } from "@neuctra/ui";
import { ArrowLeft, ArrowRight } from "lucide-react";

const ROOMS = [
  { name: "The window room", text: "The quiet one. Ask for it if you are nervous.", photo: "/gallery/photos/treatment-room.webp" },
  { name: "The garden room", text: "You look at trees, not at a ceiling.", photo: "/gallery/photos/garden-room.webp" },
  { name: "The orange chair", text: "Where children have their first ride.", photo: "/gallery/photos/orange-chair.webp" },
  { name: "The double room", text: "Two chairs, so a parent and child can sit side by side.", photo: "/gallery/photos/dental-chairs.webp" },
];

export default function RoomTour() {
  const [room, setRoom] = useState(0);
  const move = (step) => setRoom((room + step + ROOMS.length) % ROOMS.length);
  return (
    <section className="mx-auto max-w-7xl px-4 py-3 text-foreground sm:px-6 sm:py-8 flex min-h-[clamp(36rem,calc(100svh-4.25rem),56rem)] flex-col">
      <div className="flex items-end justify-between gap-6">
        <h2 className="text-balance text-4xl font-semibold leading-[1.04] tracking-tight sm:text-6xl">Have a look around</h2>
        <div className="flex shrink-0 gap-2"><IconButton size="lg" variant="ghost" className="rounded-full bg-muted" aria-label="Previous room" onClick={() => move(-1)} icon={<ArrowLeft size={20} aria-hidden="true" />} /><IconButton size="lg" variant="ghost" className="rounded-full bg-muted" aria-label="Next room" onClick={() => move(1)} icon={<ArrowRight size={20} aria-hidden="true" />} /></div>
      </div>
      <div className="relative mt-5 min-h-72 flex-1 sm:mt-8">
        <div className="absolute inset-0 overflow-hidden rounded-3xl"><div className="flex h-full transition-transform duration-700 ease-out motion-reduce:transition-none" style={{ transform: `translateX(-${room * 100}%)` }}>{ROOMS.map(({ name, photo }, index) => <img key={photo} src={photo} alt={name} aria-hidden={index !== room} width={1000} height={667} loading="lazy" className="size-full shrink-0 object-cover" />)}</div></div>
        <div aria-live="polite" className="absolute inset-x-3 bottom-3 max-w-sm rounded-2xl bg-background p-5"><h3 className="text-xl font-semibold tracking-tight">{ROOMS[room].name}</h3><p className="mt-1 leading-6 text-secondary">{ROOMS[room].text}</p></div>
      </div>
      <ul className="mt-3 grid grid-cols-4 gap-3">{ROOMS.map(({ name, photo }, index) => <li key={name}><button type="button" aria-label={name} aria-current={index === room ? "true" : undefined} onClick={() => setRoom(index)} className={`block w-full cursor-pointer overflow-hidden rounded-2xl border-4 transition-colors duration-300 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary ${index === room ? "border-primary" : "border-transparent"}`}><img src={photo} alt="" width={300} height={200} loading="lazy" className="h-14 w-full sm:h-20 object-cover" /></button></li>)}</ul>
    </section>
  );
}
