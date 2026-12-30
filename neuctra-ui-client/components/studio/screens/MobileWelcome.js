"use client";

import { useState } from "react";
import { Button } from "@neuctra/ui";

const SLIDES = [
  { photo: "/gallery/photos/lakecabin.webp", title: "Walks near you, by length", text: "Pick an hour, a morning or a full day. Every route starts at a station or a car park." },
  { photo: "/gallery/photos/map-old.webp", title: "Maps that work offline", text: "Save a route at home and follow it with no signal. Your position still shows." },
  { photo: "/gallery/photos/peaks.webp", title: "Know the weather first", text: "Wind, rain and sunset for the top of the hill, not just the nearest town." },
];

export default function MobileWelcome() {
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];
  const last = index === SLIDES.length - 1;
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col bg-background text-foreground">
      <div className="relative min-h-72 flex-1">
        <img src={slide.photo} alt="" className="absolute inset-0 size-full rounded-b-[2rem] object-cover" />
        <Button variant="secondary" className="absolute right-4 top-4 rounded-full bg-background text-foreground" onClick={() => setIndex(SLIDES.length - 1)} disabled={last}>Skip</Button>
      </div>
      <div className="px-6 pb-6 pt-7">
        <div className="flex gap-1.5" aria-hidden="true">
          {SLIDES.map((item, step) => <span key={item.title} className={`h-1 rounded-full transition-all ${step === index ? "w-8 bg-primary" : "w-3 bg-border"}`} />)}
        </div>
        <div aria-live="polite" className="min-h-36">
          <h1 className="mt-5 text-3xl font-semibold leading-tight tracking-tight">{slide.title}</h1>
          <p className="mt-3 leading-6 text-secondary">{slide.text}</p>
        </div>
        <Button size="lg" fullWidth className="mt-5" onClick={() => !last && setIndex(index + 1)}>{last ? "Create account" : "Next"}</Button>
        <Button size="lg" fullWidth variant="ghost" className="mt-2">I have an account</Button>
      </div>
    </div>
  );
}
