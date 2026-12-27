import { ArrowUpRight } from "lucide-react";

const SERVICES = [
  { title: "Identity", text: "A name, a mark and the two rules that keep them safe.", href: "#price", photo: "/gallery/photos/paper-swatches.webp", alt: "Paper colour swatches and proofs on a desk" },
  { title: "Packaging", text: "Folded, filled and dropped on the floor before you see it.", href: "#price", photo: "/gallery/photos/box-open.webp", alt: "An open cardboard box with tissue paper inside" },
  { title: "Signs", text: "Tested on people who are late.", href: "#price", photo: "/gallery/photos/parking.webp", alt: "White arrows and cars on a car park, seen from above" },
  { title: "Websites", text: "Few pages, fast, and easy to change without us.", href: "#price", photo: "/gallery/photos/desk.webp", alt: "A laptop on a long desk by a window" },
];
const SHAPES = ["lg:col-span-5", "lg:col-span-7", "lg:col-span-7", "lg:col-span-5"];
// The photos open like a shutter as the cards come into view.
const CSS = `
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .make-photo { animation: make-photo linear both; animation-timeline: view(); animation-range: entry 0% entry 90%; }
} }
@keyframes make-photo { from { clip-path: inset(22% 14% 0 14% round 3rem); transform: scale(1.15); } to { clip-path: inset(0 round 1rem); } }`;

export default function MakeBento() {
  return (
    <section id="make" className="mx-auto max-w-7xl scroll-mt-20 px-3 py-16 text-foreground sm:px-6 sm:py-24">
      <style>{CSS}</style>
      <div className="flex flex-wrap items-end justify-between gap-6"><h2 className="text-balance text-5xl font-semibold leading-[0.95] tracking-[-0.045em] sm:text-7xl">Four things we make</h2><p className="max-w-sm text-lg leading-8 text-secondary">Take one or take all four. The same two people do them, so they fit together.</p></div>
      <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
        {SERVICES.map(({ title, text, href, photo, alt }, index) => (
          <li key={title} className={`group relative flex h-72 flex-col sm:h-80 overflow-clip rounded-3xl bg-muted p-2 transition-colors duration-500 hover:bg-primary hover:text-primary-foreground lg:h-[21rem] ${SHAPES[index % SHAPES.length]}`}>
            <div className="make-photo relative flex-1 overflow-clip rounded-2xl"><img src={photo} alt={alt} width={1200} height={800} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105 motion-reduce:transform-none" /></div>
            <div className="flex items-end justify-between gap-4 p-4">
              <div><h3 className="text-3xl font-semibold tracking-tight"><a href={href} className="after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none focus-visible:after:outline-4 focus-visible:after:-outline-offset-4 focus-visible:after:outline-foreground">{title}</a></h3><p className="mt-1 leading-6">{text}</p></div>
              <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-background text-foreground transition-transform duration-500 group-hover:rotate-45 motion-reduce:transform-none"><ArrowUpRight size={20} /></span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
