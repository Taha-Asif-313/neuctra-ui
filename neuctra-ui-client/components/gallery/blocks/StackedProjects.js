import { ArrowUpRight } from "lucide-react";

const WORK = [
  { name: "Tidal", what: "Identity for a swimming club", left: "One wave. One blue. It goes on caps, lane ropes and the side of the van.", gone: "Gone: three logos, eleven colours", href: "#tidal", photo: "/gallery/photos/swim.webp", alt: "A swimmer at full stretch in a blue pool lane" },
  { name: "Kettle", what: "Packaging for a tea maker", left: "Two boxes that hold every tea. The label is the only thing that changes.", gone: "Gone: seven boxes, all the plastic", href: "#kettle", photo: "/gallery/photos/box-open.webp", alt: "An open cardboard box with tissue paper inside" },
  { name: "Night Bus", what: "Wayfinding for a city", left: "One arrow, as large as a door, lit from inside. You can read it from across the square.", gone: "Gone: forty small signs", href: "#night-bus", photo: "/gallery/photos/bus.webp", alt: "A coach with its lights on at dusk, mountains behind" },
  { name: "Common Ground", what: "Website for an allotment", left: "Three pages and one big button for people with mud on their hands.", gone: "Gone: a menu with thirty links", href: "#common-ground", photo: "/gallery/photos/garden.webp", alt: "A trowel in dark potting soil" },
];
const LOOKS = ["bg-foreground text-background", "bg-primary text-primary-foreground", "bg-muted text-foreground", "bg-foreground text-background"];
// Each card stays while the next one slides over it, and shrinks a little so the pile shows its edges.
const CSS = `
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .stacked { view-timeline: --stacked; }
  .stacked-card { transform-origin: top; animation: stacked-card linear both; animation-timeline: --stacked; animation-range: contain var(--start) contain 100%; }
} }
@keyframes stacked-card { to { transform: scale(var(--small)); } }`;

export default function StackedProjects() {
  return (
    <section id="work" className="mx-auto max-w-7xl scroll-mt-20 px-3 py-16 text-foreground sm:px-6 sm:py-24">
      <style>{CSS}</style>
      <h2 className="max-w-4xl text-balance text-5xl font-semibold leading-[0.95] tracking-[-0.045em] sm:text-7xl">Last year, and what was left of it</h2>
      <ol className="stacked mt-10 grid gap-4 sm:mt-14">
        {WORK.map(({ name, what, left, gone, href, photo, alt }, index) => (
          <li key={name} className="sticky" style={{ top: `${5.25 + index * 0.75}rem` }}>
            <article style={{ "--start": `${(index / WORK.length) * 100}%`, "--small": 1 - (WORK.length - 1 - index) * 0.035 }} className={`stacked-card grid min-h-[clamp(32rem,calc(100svh-9.5rem),42rem)] grid-rows-[1fr_auto] gap-2 overflow-hidden rounded-3xl p-2 lg:grid-cols-[1fr_1.35fr] lg:grid-rows-1 ${LOOKS[index % LOOKS.length]}`}>
              <div className="flex flex-col justify-between gap-6 p-5 max-lg:row-start-2 sm:p-8">
                <div><p className="text-lg font-medium">{what}</p><h3 className="mt-2 text-5xl font-semibold leading-[0.95] tracking-[-0.045em] sm:text-7xl">{name}</h3></div>
                <div>
                  <p className="max-w-md text-lg leading-7 sm:text-xl sm:leading-8">{left}</p><p className="mt-3 text-lg font-semibold">{gone}</p>
                  <a href={href} className="group mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-background px-6 font-semibold text-foreground focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-current"><span>See the project</span><ArrowUpRight size={18} aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none" /></a>
                </div>
              </div>
              <div className="relative min-h-52 overflow-hidden rounded-2xl"><img src={photo} alt={alt} width={1200} height={800} loading="lazy" className="absolute inset-0 size-full object-cover" /></div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
