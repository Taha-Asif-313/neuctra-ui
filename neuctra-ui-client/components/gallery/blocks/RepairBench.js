const CARDS = [
  { title: "Delivery", big: "Next day", text: "Order by 5pm. Free from $100, otherwise $6.", look: "bg-primary text-primary-foreground" },
  { title: "Returns", big: "60 days", text: "Open it, use it, bring it back. No form.", look: "bg-muted text-foreground" },
];
const PRICES = [["New battery", "$29"], ["New screen", "$89"], ["Lost earbud", "$35"], ["We cannot fix it", "$0"]];
// Photos drift inside their frames while the page moves.
const CSS = `
.bench-photo { height: 100%; }
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .bench-frame { view-timeline: --bench; }
  .bench-photo { height: 122%; animation: bench-photo linear both; animation-timeline: --bench; }
} }
@keyframes bench-photo { from { transform: translateY(-18%); } to { transform: translateY(0); } }`;

export default function RepairBench() {
  return (
    <section id="repair" className="@container scroll-mt-18 px-3 py-6 sm:px-5">
      <style>{CSS}</style>
      <div className="grid gap-3 @4xl:grid-cols-4 @4xl:grid-rows-[auto_1fr]">
        <div className="bench-frame relative min-h-96 overflow-clip rounded-[2.5rem] @4xl:col-span-2 @4xl:row-span-2 @4xl:min-h-[42rem]">
          <img src="/gallery/photos/store-repair.webp" alt="A man in glasses repairing a phone at a green work mat" width={1000} height={1300} loading="lazy" className="bench-photo absolute inset-x-0 top-0 w-full object-cover" />
          <h2 className="absolute inset-x-3 bottom-3 rounded-[2rem] bg-background p-6 text-4xl font-semibold leading-none tracking-[-0.04em] text-foreground @5xl:text-5xl">Broken? Bring it back to the bench.</h2>
        </div>
        {CARDS.map(({ title, big, text, look }) => <div key={title} className={`flex min-h-64 flex-col justify-between rounded-[2.5rem] p-6 @4xl:p-7 ${look}`}><h3 className="text-lg font-medium">{title}</h3><div><p className="text-4xl font-semibold leading-none tracking-tight @5xl:text-5xl">{big}</p><p className="mt-3 leading-6">{text}</p></div></div>)}
        <div className="grid gap-3 rounded-[2.5rem] bg-foreground p-3 text-background @4xl:col-span-2 @5xl:grid-cols-[1fr_1.2fr]">
          <div className="bench-frame relative min-h-52 overflow-clip rounded-[2rem]"><img src="/gallery/photos/store-bench.webp" alt="A young man testing parts in a full workshop" width={900} height={1100} loading="lazy" className="bench-photo absolute inset-x-0 top-0 w-full object-cover" /></div>
          <div className="flex flex-col justify-center p-3 @5xl:p-5"><h3 className="text-2xl font-semibold tracking-tight">What a repair costs</h3><dl className="mt-4 grid gap-1.5">{PRICES.map(([name, price]) => <div key={name} className="flex justify-between gap-3 rounded-2xl bg-background/10 px-4 py-3"><dt>{name}</dt><dd className="font-semibold tabular-nums">{price}</dd></div>)}</dl></div>
        </div>
      </div>
    </section>
  );
}
