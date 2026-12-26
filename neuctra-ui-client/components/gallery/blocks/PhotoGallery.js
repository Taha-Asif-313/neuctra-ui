"use client";

import { useState } from "react";
import { Lightbox } from "@neuctra/ui";

const PHOTOS = [
  { src: "/gallery/photos/peaks.webp", alt: "Snowy peaks above a sea of cloud at sunrise", caption: "Above the cloud, 05:40", span: "sm:col-span-2 sm:row-span-2" },
  { src: "/gallery/photos/lake.webp", alt: "A small boat on a turquoise mountain lake", caption: "The crossing" },
  { src: "/gallery/photos/cabin.webp", alt: "A log cabin among tall pines", caption: "First night" },
  { src: "/gallery/photos/lakecabin.webp", alt: "A wooden boathouse on a still lake", caption: "Boathouse, morning" },
  { src: "/gallery/photos/beach.webp", alt: "Waves on a pale beach at sunset", caption: "Last day" },
];

export default function PhotoGallery() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  return (
    <section className="mx-auto max-w-7xl px-5 py-20">
      <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">Six days, five photos</h2>
      <ul className="mt-10 grid auto-rows-[14rem] gap-3 sm:grid-cols-2 lg:auto-rows-[16rem] lg:grid-cols-4">
        {PHOTOS.map((photo, i) => (
          <li key={photo.src} className={photo.span}>
            <button type="button" onClick={() => { setIndex(i); setOpen(true); }} aria-label={`Open photo: ${photo.alt}`} className="group relative block size-full overflow-hidden rounded-xl focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">
              <img src={photo.src} alt="" width={1200} height={800} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transform-none" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-12 text-left text-sm font-medium text-white">{photo.caption}</span>
            </button>
          </li>
        ))}
      </ul>
      <Lightbox open={open} onOpenChange={setOpen} index={index} onIndexChange={setIndex} images={PHOTOS} />
    </section>
  );
}
