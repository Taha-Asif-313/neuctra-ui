const TEAM = [
  ["Noor Hadi", "Founder", "/gallery/photos/person-6.webp", "Writes the plan, then deletes half of it."],
  ["Eli Strand", "Engineering", "/gallery/photos/person-2.webp", "Keeps the lights on and the pages fast."],
  ["Mika Sato", "Design", "/gallery/photos/person-3.webp", "Draws everything three times."],
  ["Jo Abara", "Support", "/gallery/photos/person-5.webp", "Knows what customers really mean."],
];

export default function TeamRoster() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 lg:py-28">
      <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">Four people. No layers.</h2>
      <ul className="mt-12 border-t border-border">
        {TEAM.map(([name, role, photo, line]) => (
          <li key={name} className="group grid items-center gap-x-6 gap-y-1 border-b border-border py-6 transition-colors hover:bg-primary/5 sm:grid-cols-[auto_1fr_10rem_1.4fr] sm:px-4">
            <img src={photo} alt="" width={400} height={400} loading="lazy" className="size-20 rounded-xl object-cover grayscale transition-[filter] duration-300 group-hover:grayscale-0 max-sm:mb-2 max-sm:size-28" />
            <h3 className="text-2xl font-medium tracking-tight text-foreground transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none">{name}</h3>
            <p className="text-sm font-medium text-primary">{role}</p>
            <p className="text-secondary">{line}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
