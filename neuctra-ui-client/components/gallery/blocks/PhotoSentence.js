"use client";

import { useEffect, useRef, useState } from "react";

// A photo's address on its own line shows as a small picture inside the sentence.
const SENTENCE = [
  "Pingdeck is a night watch for websites. It looks at yours",
  "/gallery/photos/shop-till.webp",
  "every ten seconds, from five places, and lets you sleep",
  "/gallery/photos/sleeping-cat.webp",
  "until something is really wrong.",
];

export default function PhotoSentence() {
  const ref = useRef(null);
  const [lit, setLit] = useState(0);
  const words = SENTENCE.flatMap((line) => (line.startsWith("/") || line.startsWith("http") ? [line] : line.split(" ")));

  useEffect(() => {
    const read = () => {
      const { top, height } = ref.current.getBoundingClientRect();
      const page = document.scrollingElement;
      const ended = page.scrollTop + window.innerHeight >= page.scrollHeight - 4; // nothing left to scroll
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setLit(ended || still ? words.length : Math.round(((window.innerHeight * 0.85 - top) / (height + window.innerHeight * 0.25)) * words.length));
    };
    const first = requestAnimationFrame(read);
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => { cancelAnimationFrame(first); window.removeEventListener("scroll", read); window.removeEventListener("resize", read); };
  }, [words.length]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
      <p ref={ref} className="max-w-6xl text-4xl font-bold leading-[1.15] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
        {words.map((word, index) => (word.includes("/")
          ? <img key={index} src={word} alt="" width={300} height={150} loading="lazy" className={`mr-[0.26em] inline-block h-[0.82em] w-[2.1em] object-cover align-[-0.08em] transition-[clip-path] duration-700 ${index < lit ? "[clip-path:inset(0_0_0_0_round_99px)]" : "[clip-path:inset(0_32%_0_32%_round_99px)]"}`} />
          : <span key={index} className={`transition-opacity duration-500 ${index < lit ? "" : "opacity-50"}`}>{word} </span>))}
      </p>
    </section>
  );
}
