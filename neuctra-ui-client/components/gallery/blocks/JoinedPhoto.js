const PEOPLE = [
  { name: "Sam North", job: "Draws it", text: "Fifteen notebooks, all full." },
  { name: "Idris Fold", job: "Builds it", text: "Has never bought a ready-made box." },
];
// Two halves of one photo. They start apart and meet when the section reaches the middle of the screen.
const CSS = `
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .joined { view-timeline: --joined; }
  .joined-half { animation: joined-half linear both; animation-timeline: --joined; animation-range: entry 10% contain 45%; }
} }
@media (max-width: 1023px) { .joined { --calm: .3; } }
@keyframes joined-half { from { transform: translate(var(--x), calc(var(--y) * var(--calm, 1))); } }`;

export default function JoinedPhoto() {
  return (
    <section id="us" className="mx-auto grid max-w-7xl scroll-mt-20 items-center gap-10 overflow-x-clip px-4 py-20 text-foreground sm:px-6 sm:py-28 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
      <style>{CSS}</style>
      <div>
        <h2 className="text-balance text-5xl font-semibold leading-[0.95] tracking-[-0.045em] sm:text-7xl">Two people. No one in between.</h2>
        <p className="mt-6 max-w-md text-lg leading-8 text-secondary">The person who answers your email is the person who draws your logo. There is no account manager, no junior team and nothing to pass on.</p>
        <dl className="mt-8 grid gap-2 sm:grid-cols-2">{PEOPLE.map(({ name, job, text }) => <div key={name} className="rounded-3xl bg-muted p-5"><dt className="text-xl font-semibold tracking-tight">{name}</dt><dd className="mt-1 font-medium text-primary">{job}</dd><dd className="mt-3 leading-6 text-secondary">{text}</dd></div>)}</dl>
      </div>
      <div className="joined relative flex aspect-[9/10] gap-1.5">
        {["left", "right"].map((side) => (
          <div key={side} style={side === "left" ? { "--x": "-6%", "--y": "18%" } : { "--x": "6%", "--y": "-18%" }} className="joined-half relative flex-1 overflow-hidden rounded-3xl bg-muted">
            <img src="/gallery/photos/studio-duo.webp" alt={side === "left" ? "Two men build a paper package together at a wooden table" : ""} width={990} height={1100} loading="lazy" className={`absolute top-0 h-full w-[calc(200%+0.375rem)] max-w-none object-cover ${side === "left" ? "left-0" : "right-0"}`} />
          </div>
        ))}
      </div>
    </section>
  );
}
