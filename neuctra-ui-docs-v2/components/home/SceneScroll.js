"use client";

import { useEffect, useRef, useState } from "react";
import SectionHeading from "@/components/landing/SectionHeading";
import LazyImage from "@/components/home/LazyImage";

const SCENES = [
  {
    src: "/assets/scene-components.webp",
    alt: "Switches, inputs, buttons, a checkbox and a slider floating as separate dark glass pieces.",
    title: "Start from real components",
    text: "Buttons, inputs, switches and sliders that already share one theme and one set of tokens.",
  },
  {
    src: "/assets/scene-assemble.webp",
    alt: "The same pieces wired into a single page layout by glowing green lines.",
    title: "Assemble them into a page",
    text: "Compose layouts from those pieces. The MCP plans each section with props that exist.",
  },
  {
    src: "/assets/scene-flow.webp",
    alt: "Several app screens connected to each other by glowing green paths.",
    title: "Connect every screen",
    text: "Pages link into one product, and a single token change still reaches all of them.",
  },
];
const SIZE = { width: 1344, height: 756 };

export default function SceneScroll() {
  const [active, setActive] = useState(0);
  const steps = useRef([]);

  // The step crossing the middle of the viewport picks the pinned image.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => entry.isIntersecting && setActive(Number(entry.target.dataset.index))),
      { rootMargin: "-45% 0px -45% 0px" },
    );
    steps.current.forEach((step) => step && observer.observe(step));
    return () => observer.disconnect();
  }, []);

  return (
    <section
      aria-labelledby="home-scenes-heading"
      className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8"
    >
      <SectionHeading
        id="home-scenes-heading"
        eyebrow="How it comes together"
        title="Components, then pages, then a product"
      />

      <div className="mt-12 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-12">
        <ol className="space-y-12 lg:space-y-0">
          {SCENES.map((scene, index) => (
            <li
              key={scene.src}
              ref={(el) => (steps.current[index] = el)}
              data-index={index}
              className="lg:flex lg:min-h-[70vh] lg:items-center"
            >
              <div
                className={`transition-opacity duration-500 motion-reduce:transition-none ${
                  active === index ? "lg:opacity-100" : "lg:opacity-75"
                }`}
              >
                {/* Dimmed steps keep AA contrast: 75% opacity, and a grey number instead of a faded green one. */}
                <span className={`font-mono text-xs text-primary ${active === index ? "" : "lg:text-secondary"}`}>0{index + 1}</span>
                <h3 className="mt-2 text-balance text-2xl font-semibold text-foreground">{scene.title}</h3>
                <p className="mt-3 max-w-md text-pretty leading-7 text-secondary">{scene.text}</p>
                {/* Phones and tablets: each image under its own step. */}
                <LazyImage {...scene} {...SIZE} className="mt-6 lg:hidden" />
              </div>
            </li>
          ))}
        </ol>

        {/* Wide screens: one pinned frame, images crossfade as the steps scroll past. */}
        <div className="hidden lg:block">
          <div className="sticky top-[calc(50vh-12rem)]">
            <div className="relative" style={{ aspectRatio: `${SIZE.width} / ${SIZE.height}` }}>
              {SCENES.map((scene, index) => (
                <LazyImage
                  key={scene.src}
                  {...scene}
                  {...SIZE}
                  aria-hidden={active !== index}
                  className={`absolute inset-0 transition-[opacity,transform] duration-700 motion-reduce:transition-none ${
                    active === index ? "scale-100 opacity-100" : "scale-95 opacity-0"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
