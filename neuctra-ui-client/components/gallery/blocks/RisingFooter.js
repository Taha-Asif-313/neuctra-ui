const NAME = "Northfold";
const COLUMNS = [
  { title: "See", links: [["Work", "#work"], ["What we make", "#make"], ["How it goes", "#how"]] },
  { title: "Ask", links: [["Price", "#price"], ["Questions", "#questions"], ["Tell us your idea", "#contact"]] },
];
// The letters rise one after the other while the footer comes into view.
const CSS = `
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .rising { view-timeline: --rising; }
  .rising-letter { animation: rising-letter linear both; animation-timeline: --rising; animation-range: entry var(--start) entry calc(var(--start) + 45%); }
} }
@keyframes rising-letter { from { transform: translateY(70%); } }`;

export default function RisingFooter() {
  return (
    <footer className="p-3">
      <style>{CSS}</style>
      <div className="rising overflow-clip rounded-3xl bg-foreground px-5 pt-10 text-background sm:px-10 sm:pt-14">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr]">
          <div><p className="text-lg">Write to both of us</p><a href="mailto:hello@example.com" className="mt-2 inline-block break-all rounded-lg text-3xl font-semibold tracking-tight underline decoration-2 underline-offset-8 transition-colors duration-300 hover:decoration-primary focus-visible:outline-3 focus-visible:outline-background sm:text-5xl">hello@example.com</a><p className="mt-6 leading-7">12 Mill Yard, second door. The table is by the window.</p></div>
          {COLUMNS.map(({ title, links }) => <nav key={title} aria-label={title}><h2 className="font-semibold">{title}</h2><ul className="mt-2 text-lg">{links.map(([label, href]) => <li key={href}><a href={href} className="inline-block rounded-lg py-1.5 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-background">{label}</a></li>)}</ul></nav>)}
        </div>
        <p aria-label={NAME} role="img" className="mt-12 flex justify-between overflow-clip text-[20.5vw] font-semibold leading-none tracking-[-0.03em]">{[...NAME].map((letter, index) => <span key={index} aria-hidden="true" style={{ "--start": `${20 + index * 4}%` }} className="rising-letter">{letter}</span>)}</p>
      </div>
    </footer>
  );
}
