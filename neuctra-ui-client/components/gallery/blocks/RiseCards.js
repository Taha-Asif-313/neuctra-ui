const CARDS = [
  { title: "It is all yours", text: "Every file, every sketch, every font licence. You never have to ask us for a logo again.", photo: "/gallery/photos/box-pair.webp", alt: "Two plain cardboard boxes, one behind the other" },
  { title: "Fridays are open", text: "Come and stand at the table. If you live far away, we point a camera at it.", photo: "/gallery/photos/studio-measure.webp", alt: "A man in a green apron measures a paper model" },
  { title: "A year of small fixes", text: "A new size, a typo, one more sign. For twelve months we just do it.", photo: "/gallery/photos/screen-print.webp", alt: "A man in a pink hoodie pulls a screen print" },
];
// The cards arrive from different depths and line up as you scroll.
const CSS = `
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .rise-cards { view-timeline: --rise; }
  .rise-card { animation: rise-card linear both; animation-timeline: --rise; animation-range: entry 0% cover 45%; }
} }
@keyframes rise-card { from { transform: translateY(var(--rise)) scale(.94); } }`;

export default function RiseCards() {
  return (
    <section className="mx-auto max-w-7xl overflow-y-clip px-3 py-16 text-foreground sm:px-6 sm:py-24">
      <style>{CSS}</style>
      <h2 className="max-w-3xl text-balance text-5xl font-semibold leading-[0.95] tracking-[-0.045em] sm:text-7xl">Good to know before you write</h2>
      <ul className="rise-cards mt-10 flex snap-x snap-mandatory gap-3 [scrollbar-width:none] max-md:-mx-3 max-md:overflow-x-auto max-md:px-3 md:grid md:grid-cols-3">
        {CARDS.map(({ title, text, photo, alt }, index) => (
          <li key={title} style={{ "--rise": `${4 + index * 5}rem` }} className="rise-card group flex flex-col max-md:w-[84%] max-md:shrink-0 max-md:snap-center rounded-3xl bg-muted p-2">
            <div className="overflow-hidden rounded-2xl"><img src={photo} alt={alt} width={1100} height={733} loading="lazy" className="aspect-[4/5] w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105 motion-reduce:transform-none max-md:aspect-[4/3]" /></div>
            <div className="p-5"><h3 className="text-2xl font-semibold tracking-tight">{title}</h3><p className="mt-2 text-lg leading-7 text-secondary">{text}</p></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
