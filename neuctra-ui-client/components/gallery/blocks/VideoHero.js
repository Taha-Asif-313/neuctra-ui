"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Pause, Play } from "lucide-react";

const FACTS = [["4 visits", "kept free every morning for pain"], ["45 minutes", "for your first visit, never less"], ["1 dentist", "who sees you every time"]];
// The two small pieces that round the inner corners where the panel is cut out of the video.
const CORNER = "pointer-events-none absolute size-8 rounded-bl-3xl max-lg:hidden [box-shadow:-1.1rem_1.1rem_0_1rem_var(--background)] [clip-path:inset(0)]";

export default function VideoHero() {
  const video = useRef(null);
  const [playing, setPlaying] = useState(false);

  // The picture shows first. The video loads after the page, and not at all for visitors who asked for less motion or less data.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData) return undefined;
    const start = () => video.current?.play().catch(() => {});
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, []);

  return (
    <section className="flex min-h-[clamp(34rem,calc(100svh-6.25rem),56rem)] flex-col px-3 pb-3 text-foreground max-sm:min-h-[calc(100svh-4.25rem)]">
      <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col">
        <div className="relative min-h-44 flex-1 overflow-hidden rounded-3xl bg-muted">
          <img src="/gallery/photos/dentist-chat.webp" alt="A dentist in green scrubs talks with a young man in the chair" width={1280} height={720} fetchPriority="high" className="absolute inset-0 size-full object-cover object-[80%_20%]" />
          <video ref={video} src="/gallery/photos/dentist-chat.mp4" muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} className={`absolute inset-0 size-full object-cover object-[80%_20%] transition-opacity duration-700 ${playing ? "" : "opacity-0"}`} />
          <button type="button" aria-label={playing ? "Pause the video" : "Play the video"} onClick={() => (playing ? video.current.pause() : video.current.play())} className="absolute right-4 top-4 grid size-12 cursor-pointer place-items-center rounded-full bg-background text-foreground focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">{playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}</button>
        </div>
        <div className="relative rounded-tr-3xl bg-background pt-5 max-lg:px-2 lg:pt-7 lg:absolute lg:bottom-0 lg:left-0 lg:w-[31rem] lg:pr-8">
          <span aria-hidden="true" className={`${CORNER} -top-[31px] left-0`} /><span aria-hidden="true" className={`${CORNER} bottom-0 left-[calc(100%-1px)]`} />
          <h1 className="text-balance text-4xl font-semibold leading-[1.02] tracking-tight sm:text-6xl">A dentist who explains first</h1>
          <p className="mt-3 max-w-md leading-7 text-secondary sm:mt-4 sm:text-lg">You see what we see, hear what can wait, and know the price before we start.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <a href="#book" className="group inline-flex min-h-13 items-center gap-2 rounded-full bg-primary px-5 sm:px-7 font-semibold text-primary-foreground focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary"><span>Book a visit</span><ArrowRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none" /></a>
            <a href="#visit" className="inline-flex min-h-13 items-center rounded-full bg-muted px-5 sm:px-7 font-semibold transition-colors hover:text-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">What brings you in?</a>
          </div>
        </div>
      </div>
      <dl className="mx-auto mt-4 grid w-full max-w-7xl grid-cols-3 gap-2 sm:gap-3 lg:mt-3">
        {FACTS.map(([title, text]) => <div key={title} className="rounded-2xl bg-muted p-3 sm:rounded-3xl sm:px-6 sm:py-4"><dt className="text-lg sm:text-2xl font-semibold tracking-tight">{title}</dt><dd className="text-sm leading-5 text-secondary sm:text-base">{text}</dd></div>)}
      </dl>
    </section>
  );
}
