const STEPS = [
  { title: "Start", links: [["Free lesson", "#free"], ["Find your level", "#level"]], height: "lg:h-56" },
  { title: "Learn", links: [["Evening groups", "#groups"], ["One to one", "#one"], ["Summer weeks", "#summer"]], height: "lg:h-72" },
  { title: "Practise", links: [["Talk tables", "#tables"], ["Film nights", "#films"], ["Library", "#library"], ["Exchange", "#exchange"]], height: "lg:h-88" },
  { title: "Pass", links: [["Exam dates", "#dates"], ["Mock exams", "#mock"], ["Certificates", "#certificates"], ["Results", "#results"], ["Stories", "#stories"]], height: "lg:h-104" },
];
// The four blocks rise one after the other as the footer comes in.
const CSS = `
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) and (min-width: 1024px) {
  .climb { view-timeline: --climb; }
  .climb-step { animation: climb-step linear both; animation-timeline: --climb; animation-range: entry calc(var(--i) * 12%) entry calc(50% + var(--i) * 12%); }
} }
@keyframes climb-step { from { transform: translateY(100%); } }`;

export default function StepsFooter() {
  return (
    <footer className="climb relative overflow-clip bg-background text-foreground">
      <style>{CSS}</style>
      <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:absolute lg:inset-x-0 lg:top-0"><p className="text-5xl font-bold tracking-[-0.05em] sm:text-7xl">Lingua Nord</p><p className="mt-4 max-w-xs text-lg leading-7">Norwegian for people who moved here. Storgata 31, second floor.</p></div>
      <div className="grid items-end max-lg:mt-10 sm:max-lg:grid-cols-2 lg:grid-cols-4 lg:pt-24">
        {STEPS.map(({ title, links, height }, index) => (
          <nav key={title} aria-label={title} style={{ "--i": index }} className={`climb-step p-5 sm:max-lg:h-full lg:p-7 ${height} ${index % 2 ? "bg-foreground text-background" : "bg-primary text-primary-foreground"}`}>
            <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
            <ul className="mt-3 text-lg">{links.map(([label, href]) => <li key={href}><a href={href} className="inline-block py-1.5 font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-current">{label}</a></li>)}</ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
