const LINKS = [["Boards", "#boards"], ["Wetsuits", "#wetsuits"], ["Lessons", "#lessons"], ["Repairs", "#repairs"], ["Tide times", "#tides"]];
// The photo drifts inside the letters while the footer scrolls past.
const CSS = `
.sea-name { background: url("/gallery/photos/beach.webp") center 60% / 120% auto; background-clip: text; -webkit-background-clip: text; }
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .sea-name { animation: sea-name linear both; animation-timeline: view(); }
} }
@keyframes sea-name { from { background-position: 0% 30%; } to { background-position: 100% 70%; } }`;

/** The name is a window: one photo of the sea shows through the letters. */
export default function PhotoNameFooter() {
  return (
    <footer className="@container overflow-clip bg-background text-foreground">
      <style>{CSS}</style>
      <p className="sea-name select-none pt-6 text-center text-[31cqw] font-black uppercase leading-[0.82] tracking-[-0.075em] text-transparent forced-colors:text-[CanvasText]">Swell</p>
      <div className="mx-auto grid max-w-7xl gap-x-10 gap-y-6 px-4 py-8 sm:px-6 md:grid-cols-[1fr_auto]">
        <nav aria-label="Footer"><ul className="flex flex-wrap gap-x-8 text-xl font-bold">{LINKS.map(([label, href]) => <li key={href}><a href={href} className="inline-block py-2 decoration-primary decoration-3 underline-offset-6 hover:underline focus-visible:outline-2 focus-visible:outline-primary">{label}</a></li>)}</ul></nav>
        <p className="text-lg md:py-2">Harbour wall, unit 5. Open when the flag is up.</p>
      </div>
    </footer>
  );
}
