import { ArrowRight } from "lucide-react";

// The photo starts as a small rounded window and opens to the full width as it reaches the middle of the screen.
const CSS = `
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .opening { view-timeline: --opening; }
  .opening-window { animation: opening-window linear both; animation-timeline: --opening; animation-range: entry 15% contain 50%; }
  .opening-photo { animation: opening-photo linear both; animation-timeline: --opening; animation-range: entry 0% exit 100%; }
} }
@keyframes opening-window { from { clip-path: inset(18% 24% round 6rem); } to { clip-path: inset(0 round 1.5rem); } }
@keyframes opening-photo { from { transform: scale(1.25); } to { transform: scale(1); } }`;

export default function OpeningCta() {
  return (
    <section className="opening px-3 py-6 text-foreground">
      <style>{CSS}</style>
      <div className="opening-window relative h-[clamp(34rem,calc(100svh-6rem),56rem)] overflow-clip rounded-3xl bg-muted">
        <img src="/gallery/photos/studio-room.webp" alt="A bright studio with a long white table and many plants" width={1100} height={733} loading="lazy" className="opening-photo absolute inset-0 size-full object-cover" />
        <div className="absolute inset-x-3 bottom-3 max-w-2xl rounded-3xl bg-primary p-7 text-primary-foreground sm:inset-x-6 sm:bottom-6 sm:p-10">
          <h2 className="text-balance text-5xl font-semibold leading-[0.95] tracking-[-0.045em] sm:text-7xl">Two places are left for next year</h2>
          <a href="#contact" className="group mt-7 inline-flex min-h-14 items-center gap-2 rounded-full bg-background px-8 text-lg font-semibold text-foreground focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground"><span>Take one</span><ArrowRight size={20} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none" /></a>
        </div>
      </div>
    </section>
  );
}
