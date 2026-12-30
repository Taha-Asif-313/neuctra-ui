const LINKS = [["Cabins", "#cabins"], ["The lake", "#lake"], ["Prices", "#prices"], ["Gift a night", "#gift"], ["Winter opening", "#winter"], ["House rules", "#rules"]];
// The photo moves slower than the page, so the lake seems to lie behind it.
const CSS = `
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .far-photo { animation: far-photo linear both; animation-timeline: view(); }
} }
@keyframes far-photo { from { transform: translateY(-14%); } to { transform: translateY(0); } }`;

export default function FullPhotoFooter() {
  return (
    <footer className="relative isolate overflow-clip bg-black text-white">
      <style>{CSS}</style>
      <img src="/gallery/photos/lakecabin.webp" alt="" width={1600} height={1067} loading="lazy" className="far-photo absolute inset-x-0 top-0 -z-10 h-[116%] w-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/45 to-black/20" />
      <div className="mx-auto flex min-h-[max(38rem,88svh)] max-w-7xl flex-col justify-between px-4 pb-6 pt-10 sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-6"><p className="text-xl font-semibold">Vannstua</p><a href="#book" className="inline-flex h-12 items-center rounded-full bg-white px-6 font-semibold text-black transition-colors hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Check free nights</a></div>
        <div>
          <p className="max-w-3xl text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-6xl">Seven cabins on the north shore, two hours from the city</p>
          <nav aria-label="Footer" className="mt-10 border-t border-white/60 pt-2"><ul className="grid grid-cols-2 text-lg font-medium sm:grid-cols-3 lg:grid-cols-6">{LINKS.map(([label, href]) => <li key={href}><a href={href} className="inline-block py-3 decoration-2 underline-offset-8 hover:underline focus-visible:outline-2 focus-visible:outline-white">{label}</a></li>)}</ul></nav>
          <p className="mt-3 flex flex-wrap justify-between gap-x-8 gap-y-1"><span>Nordre strand 4, open all year</span><a href="tel:+15550147" className="py-1 underline underline-offset-4">555 0147</a></p>
        </div>
      </div>
    </footer>
  );
}
