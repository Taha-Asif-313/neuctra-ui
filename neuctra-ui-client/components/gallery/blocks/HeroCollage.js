"use client";

import { Button } from "@neuctra/ui";
import { ArrowRight } from "lucide-react";

const PHOTOS = [
  ["/gallery/photos/living.webp", "A bright lounge with pale chairs and a black floor lamp", "row-span-2"],
  ["/gallery/photos/coffee.webp", "Three people touching coffee cups together", ""],
  ["/gallery/photos/plant.webp", "An aloe in a mint green pot", ""],
  ["/gallery/photos/kitchen.webp", "Two people cooking and laughing in a white kitchen", "col-span-2"],
];

export default function HeroCollage() {
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-[1fr_1.2fr] lg:py-24">
      <div>
        <h1 className="text-5xl font-semibold leading-[1.02] tracking-tight text-foreground sm:text-7xl">Move in on Friday. Belong by Sunday.</h1>
        <p className="mt-6 max-w-md text-lg leading-8 text-secondary">Furnished homes with neighbours who say hello, on a contract that fits on one page.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" iconAfter={<ArrowRight size={16} />}>Find a room</Button>
          <Button size="lg" variant="outline">Visit a house</Button>
        </div>
      </div>
      <div className="grid h-[28rem] grid-cols-2 grid-rows-3 gap-3 sm:h-[38rem] sm:gap-4">
        {PHOTOS.map(([photo, alt, span]) => (
          <div key={photo} className={`group min-h-0 overflow-hidden rounded-2xl bg-muted ${span}`}>
            <img src={photo} alt={alt} width={1200} height={800} className="size-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transform-none" />
          </div>
        ))}
      </div>
    </section>
  );
}
