const TREE = [
  ["Platform", [["Pipelines", "#pipelines"], ["Runners", "#runners"], ["Secrets", "#secrets"]]],
  ["Guides", [["First build", "#first"], ["Caching", "#caching"], ["Moving over", "#moving"]]],
  ["Company", [["People", "#people"], ["Prices", "#prices"], ["Security", "#security"]]],
];
// The lines draw from the root to the leaves while the footer scrolls in.
const CSS = `
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .tree { view-timeline: --tree; }
  .tree-line { animation: tree-line linear both; animation-timeline: --tree; animation-range: entry 25% entry 90%; }
} }
@keyframes tree-line { from { stroke-dashoffset: 1; } }`;

/** The site drawn as a branching line, from the name down to every page. */
export default function TreeFooter() {
  return (
    <footer className="tree bg-foreground text-background">
      <style>{CSS}</style>
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-14 sm:px-6">
        <div className="flex flex-col items-start md:items-center"><a href="#top" className="flex h-16 items-center gap-3 rounded-full bg-primary px-7 font-mono text-xl font-bold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-background">trunkline</a></div>
        <svg viewBox="0 0 1200 110" preserveAspectRatio="none" aria-hidden="true" fill="none" className="h-24 w-full stroke-background max-md:hidden">{["M600 0V40Q600 60 580 60H220Q200 60 200 80V110", "M600 0V110", "M600 0V40Q600 60 620 60H980Q1000 60 1000 80V110"].map((d) => <path key={d} d={d} pathLength="1" strokeDasharray="1" strokeWidth="2" vectorEffect="non-scaling-stroke" className="tree-line" />)}</svg>
        <div className="grid gap-8 max-md:ml-8 max-md:border-l-2 max-md:border-background max-md:pt-8 md:grid-cols-3 md:gap-0">
          {TREE.map(([title, links]) => (
            <nav key={title} aria-label={title} className="md:mx-auto">
              <h2 className="relative flex h-12 items-center border-2 border-background px-5 font-mono text-lg font-bold max-md:ml-6 max-md:inline-flex max-md:before:absolute max-md:before:right-full max-md:before:h-0.5 max-md:before:w-6 max-md:before:bg-background md:justify-center">{title}</h2>
              <ul className="ml-6 border-l-2 border-background pt-3 max-md:ml-12">{links.map(([label, href], index) => <li key={href} className={`relative ${index === links.length - 1 ? "-mb-px before:absolute before:-left-0.5 before:bottom-0 before:h-[calc(50%-1px)] before:w-0.5 before:bg-foreground" : ""}`}><a href={href} className="group flex items-center gap-3 py-2 font-mono focus-visible:outline-2 focus-visible:outline-background"><span aria-hidden="true" className="h-0.5 w-6 bg-background transition-[width,background-color] duration-300 group-hover:w-10 group-hover:bg-primary motion-reduce:transition-none" /><span className="group-hover:underline group-hover:underline-offset-4">{label}</span></a></li>)}</ul>
            </nav>
          ))}
        </div>
        <p className="mt-12 flex flex-wrap justify-between gap-3 border-t border-background/40 pt-5 text-sm"><span>Trunkline runs your builds on your own machines.</span><a href="mailto:hello@example.com" className="py-1 underline underline-offset-4">hello@example.com</a></p>
      </div>
    </footer>
  );
}
