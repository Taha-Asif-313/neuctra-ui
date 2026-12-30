"use client";

import { ArrowRight } from "lucide-react";

const TILES = [
  { name: "Headphones", text: "Four pairs, from the train to the desk", photo: "/gallery/photos/store-hush.webp", look: "bg-[#f0f0ed] text-[#15130a]", place: "col-span-2 row-span-2", big: true },
  { name: "Phones", text: "Two sizes", photo: "/gallery/photos/store-slab.webp", look: "bg-[#f0f0ed] text-[#15130a]", place: "row-span-2" },
  { name: "Earbuds", text: "Two pairs", photo: "/gallery/photos/store-buds.webp", look: "bg-[#f0f0ed] text-[#15130a]", place: "" },
  { name: "Watches", text: "Two faces", photo: "/gallery/photos/store-loop.webp", look: "bg-[#f0f0ed] text-[#15130a]", place: "" },
  { name: "Speakers", text: "One for the garden, one for the shelf", photo: "/gallery/photos/store-brick.webp", look: "bg-[#b45309] text-white", place: "col-span-2" },
  { name: "Accessories", text: "Keys, mouse, cable, controller", photo: "/gallery/photos/store-pad.webp", look: "bg-[#f0f0ed] text-[#15130a]", place: "col-span-2" },
];
// Tiles grow into place as they come up the page.
const CSS = `
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) { .category-tile { animation: category-tile linear both; animation-timeline: view(); animation-range: entry 0% entry 90%; } } }
@keyframes category-tile { from { transform: translateY(4rem) scale(.9); } }`;

export default function CategoryTiles() {
  return (
    <section className="@container px-3 py-12 text-foreground sm:px-5 sm:py-20">
      <style>{CSS}</style>
      <h2 className="px-2 text-4xl font-semibold leading-none tracking-[-0.04em] sm:text-6xl">Where do you want to start?</h2>
      <ul className="mt-8 grid auto-rows-[11rem] grid-cols-2 gap-3 @4xl:auto-rows-[15rem] @4xl:grid-cols-4">
        {TILES.map(({ name, text, photo, look, place, big }) => (
          <li key={name} className={`category-tile ${place}`}>
            {/* The photos keep their light backdrop in the dark theme, so the type on them stays dark. */}
            <a href="#shop" onClick={() => window.dispatchEvent(new CustomEvent("shop:show", { detail: name }))} className={`group relative block size-full overflow-hidden rounded-[2rem] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground ${look}`}>
              <img src={photo} alt="" width={900} height={900} loading="lazy" className={`absolute transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transform-none ${place === "row-span-2" ? "inset-x-0 bottom-0 w-full group-hover:-translate-y-4" : big ? "bottom-0 right-0 h-[82%] w-auto max-w-none group-hover:rotate-6 group-hover:scale-105" : place ? "right-0 top-0 h-full w-auto max-w-none group-hover:-translate-x-4 group-hover:-rotate-6" : "-bottom-2 -right-2 h-[82%] w-auto max-w-none group-hover:-rotate-12"}`} />
              <span className={`absolute left-5 top-5 ${place === "col-span-2" ? "max-w-[46%]" : "max-w-[80%]"}`}><span className={`block font-semibold tracking-tight ${big ? "text-3xl @4xl:text-5xl" : "text-xl @4xl:text-2xl"}`}>{name}</span><span className={`mt-1 leading-5 ${place ? "block" : "hidden @4xl:block"}`}>{text}</span></span>
              {place && <span aria-hidden="true" className="absolute bottom-4 left-4 grid size-11 place-items-center overflow-hidden rounded-full bg-[#15130a] text-white transition-[width] duration-500 group-hover:w-20 motion-reduce:transition-none"><ArrowRight size={18} /></span>}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
