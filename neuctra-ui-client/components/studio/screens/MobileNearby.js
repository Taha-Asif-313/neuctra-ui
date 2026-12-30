"use client";

import { useState } from "react";
import { Button, IconButton, Input } from "@neuctra/ui";
import { LocateFixed, Navigation, Search } from "lucide-react";

const PLACES = [
  { name: "Tilt Coffee", kind: "Coffee, light lunches", walk: 4, closes: "18:00", x: 30, y: 36, photo: "/gallery/photos/coffee.webp" },
  { name: "Crumb Bakery", kind: "Bread and pastries", walk: 7, closes: "16:00", x: 66, y: 26, photo: "/gallery/photos/bread.webp" },
  { name: "Long Table", kind: "Noodles, bowls", walk: 9, closes: "22:00", x: 74, y: 58, photo: "/gallery/photos/noodles.webp" },
  { name: "Green Counter", kind: "Salads to take away", walk: 3, closes: "20:30", x: 38, y: 68, photo: "/gallery/photos/salad.webp" },
];

export default function MobileNearby() {
  const [at, setAt] = useState(0);
  const [query, setQuery] = useState("");
  const place = PLACES[at];
  const shown = (item) => `${item.name} ${item.kind}`.toLowerCase().includes(query.trim().toLowerCase());
  const search = (value) => {
    setQuery(value);
    const first = PLACES.findIndex((item) => `${item.name} ${item.kind}`.toLowerCase().includes(value.trim().toLowerCase()));
    if (first >= 0) setAt(first);
  };
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col bg-background text-foreground">
      <h1 className="sr-only">Places nearby</h1>
      <div className="relative min-h-96 flex-1 overflow-hidden bg-muted">
        <svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 size-full">
          <path className="fill-primary/20" d="M0 92C22 84 34 100 54 96S84 78 100 84V104C82 98 72 112 54 114S20 104 0 112Z" />
          <path className="fill-primary/10" d="M44 8h22v20H44z M8 48h16v18H8z" />
          <g className="stroke-background" fill="none" strokeWidth="3.4"><path d="M-5 42 105 30M34 -5 42 135M84 -5 78 135M-5 76 105 68" /></g>
          <g className="stroke-background" fill="none" strokeWidth="1.6"><path d="M14 -5 20 80M58 -5 62 76M-5 18 105 12M-5 58 105 50M70 74 72 135" /></g>
        </svg>
        <div className="absolute inset-x-4 top-5 z-10 rounded-xl bg-background"><Input type="search" label="Search nearby" wrapperClassName="space-y-0!" labelClassName="sr-only" placeholder="Search nearby" prefixIcon={Search} value={query} onChange={(event) => search(event.target.value)} /></div>
        {PLACES.map((item, index) => shown(item) && (
          <button key={item.name} type="button" aria-label={`${item.name}, ${item.walk} minutes on foot`} aria-pressed={index === at} onClick={() => setAt(index)} style={{ left: `${item.x}%`, top: `${item.y}%` }} className="absolute grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center overflow-hidden rounded-full border-4 border-background transition-transform aria-pressed:z-10 aria-pressed:scale-125 aria-pressed:border-primary focus-visible:outline-2 focus-visible:outline-primary"><img src={item.photo} alt="" className="size-full object-cover" /></button>
        ))}
        <span role="img" aria-label="You are here" className="absolute left-[52%] top-[52%] size-5 rounded-full border-4 border-background bg-primary" />
        <IconButton variant="secondary" size="lg" aria-label="Centre on me" onClick={() => search("")} className="absolute! bottom-10 right-4 rounded-full bg-background text-foreground" icon={<LocateFixed size={20} aria-hidden="true" />} />
      </div>
      <section aria-live="polite" aria-label="Chosen place" className="relative -mt-6 rounded-t-3xl bg-background px-5 pb-6 pt-5">
        <div className="flex gap-4">
          <img src={place.photo} alt="" className="size-20 shrink-0 rounded-2xl object-cover" />
          <div><h2 className="text-xl font-semibold tracking-tight">{place.name}</h2><p className="text-sm text-secondary">{place.kind}</p><p className="mt-1.5 text-sm">Open until {place.closes}</p></div>
        </div>
        <Button size="lg" fullWidth className="mt-4" iconBefore={<Navigation size={18} aria-hidden="true" />}>Walk there, {place.walk} min</Button>
      </section>
    </div>
  );
}
