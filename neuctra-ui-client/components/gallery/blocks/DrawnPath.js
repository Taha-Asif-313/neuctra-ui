const STEPS = [
  { title: "Listen", time: "1 week", text: "We talk to the people who will use it, not only the people who pay for it.", photo: "/gallery/photos/studio-listen.webp", alt: "Two men look at a laptop and a notebook together" },
  { title: "Draw", time: "2 weeks", text: "Three routes on paper. You choose one with us, at the table.", photo: "/gallery/photos/drawing-hands.webp", alt: "Hands draw a plan with a pencil and a ruler" },
  { title: "Make", time: "As long as it needs", text: "Printed, folded, built. You see it every Friday, finished or not.", photo: "/gallery/photos/studio-hands.webp", alt: "Hands glue a paper model on a cutting mat" },
];
const DROPS = ["", "lg:mt-28", "lg:mt-56"];
const CSS = `
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .drawn-path { view-timeline: --path; }
  .drawn-path-line { animation: drawn-path-line linear both; animation-timeline: --path; animation-range: entry 45% contain 90%; }
  .drawn-path-card { animation: drawn-path-card linear both; animation-timeline: view(); animation-range: entry 0% cover 40%; }
} }
@keyframes drawn-path-line { from { stroke-dashoffset: 100; } }
@keyframes drawn-path-card { from { transform: translateY(5rem) rotate(var(--lean)); } }`;

export default function DrawnPath() {
  return (
    <section id="how" className="scroll-mt-20 overflow-x-clip px-3 py-16 text-foreground sm:px-6 sm:py-24">
      <style>{CSS}</style>
      <div className="drawn-path relative mx-auto max-w-7xl">
        {/* The pencil line behind the cards is drawn by the scroll. */}
        <svg viewBox="0 0 1200 900" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 hidden size-full lg:block"><path d="M640 40C900 -20 1180 60 1120 220S420 240 300 420 20 720 260 800 760 640 1180 860" pathLength="100" strokeDasharray="100" fill="none" strokeWidth="22" strokeLinecap="round" className="drawn-path-line stroke-primary" /></svg>
        <h2 className="relative text-balance text-5xl font-semibold leading-[0.95] tracking-[-0.045em] sm:text-7xl lg:max-w-lg">How a project goes</h2>
        <ol className="relative mt-10 grid gap-3 sm:gap-5 lg:grid-cols-3">
          {STEPS.map(({ title, time, text, photo, alt }, index) => (
            <li key={title} style={{ "--lean": `${index % 2 ? 5 : -5}deg` }} className={`drawn-path-card rounded-3xl bg-muted p-2 sm:max-lg:grid sm:max-lg:grid-cols-2 sm:max-lg:items-center lg:self-start ${DROPS[index % DROPS.length]}`}>
              <img src={photo} alt={alt} width={1100} height={733} loading="lazy" className="aspect-[4/3] w-full rounded-2xl object-cover" />
              <div className="p-5"><div className="flex flex-wrap items-baseline justify-between gap-x-4"><h3 className="text-4xl font-semibold tracking-[-0.035em]">{title}</h3><p className="font-medium text-primary">{time}</p></div><p className="mt-3 text-lg leading-7 text-secondary">{text}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
