const COLUMNS = [["Shop", [["Everything", "#shop"], ["Quiet mode", "#quiet"], ["Phone sizes", "#size"], ["Build a box", "#box"]]], ["Help", [["Find a gift", "#gift"], ["Trade in", "#trade"], ["Repairs", "#repair"], ["Questions", "#questions"]]], ["Visit", [["40 Socket Street", "#visit"], ["Compare two pairs", "#compare"], ["The bad bits", "#notes"]]]];
// Scrolling pulls the cable across, the plug goes in, and the name switches on.
const CSS = `
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .plug-footer { view-timeline: --plug; }
  .plug-cable { animation: plug-cable linear both; animation-timeline: --plug; animation-range: entry 25% entry 88%; }
  .plug-end { animation: plug-end linear both; animation-timeline: --plug; animation-range: entry 25% entry 88%; }
  .plug-name { animation: plug-name linear both; animation-timeline: --plug; animation-range: entry 86% entry 96%; }
} }
@keyframes plug-cable { from { stroke-dashoffset: .55; } }
@keyframes plug-end { from { transform: translateX(-420px); } }
@keyframes plug-name { from { color: color-mix(in srgb, var(--background) 45%, var(--foreground)); } }`;

export default function PlugFooter() {
  return (
    <footer className="@container px-3 pb-3 pt-6 sm:px-5">
      <style>{CSS}</style>
      <div className="plug-footer overflow-clip rounded-[2.5rem] bg-foreground p-6 text-background @4xl:p-10">
        <div className="flex flex-wrap justify-between gap-10">
          <p className="max-w-sm text-2xl font-semibold leading-8 tracking-tight">Sixteen things that plug in, and people who can fix them.</p>
          <div className="grid w-full grid-cols-2 gap-8 @3xl:w-auto @3xl:grid-cols-3 @4xl:gap-14">
            {COLUMNS.map(([title, links]) => <nav key={title} aria-label={title}><h2 className="font-semibold">{title}</h2><ul className="mt-2">{links.map(([label, href]) => <li key={label}><a href={href} className="inline-block rounded-lg py-1.5 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-background">{label}</a></li>)}</ul></nav>)}
          </div>
        </div>
        <svg viewBox="0 0 1000 110" aria-hidden="true" className="mt-8 w-full overflow-visible" fill="none">
          <path d="M-60 70C120 70 150 20 300 20S480 90 640 62 760 55 800 55" pathLength="1" strokeDasharray="1" className="plug-cable stroke-background" strokeWidth="9" strokeLinecap="round" />
          <g className="plug-end"><rect x="794" y="33" width="62" height="44" rx="14" className="fill-background" /><path d="M856 45h22M856 65h22" className="stroke-background" strokeWidth="7" strokeLinecap="round" /></g>
          <rect x="872" y="8" width="94" height="94" rx="28" className="fill-primary" /><path d="M890 45h20M890 65h20" className="stroke-primary-foreground" strokeWidth="9" strokeLinecap="round" />
        </svg>
        <p aria-hidden="true" className="plug-name mt-2 select-none text-center text-[23.5cqw] font-semibold leading-[0.95] tracking-[-0.06em] text-primary dark:text-background">Fourpin</p>
        <p className="mt-4 text-sm">Fourpin, 40 Socket Street. Open every day, 10 to 7.</p>
      </div>
    </footer>
  );
}
