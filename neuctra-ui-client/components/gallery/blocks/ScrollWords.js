const ROWS = [
  [{ word: "Logos", photo: "/gallery/photos/paper-swatches.webp" }, { word: "Boxes", photo: "/gallery/photos/box-open.webp" }, { word: "Labels", photo: "/gallery/photos/print-frame.webp" }],
  [{ word: "Signs", photo: "/gallery/photos/parking.webp" }, { word: "Websites", photo: "/gallery/photos/laptop-hands.webp" }, { word: "Posters", photo: "/gallery/photos/letterpress.webp" }],
];
// The rows move with the scroll and stop when it stops, so there is nothing to pause.
const CSS = `
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .scroll-words { view-timeline: --words; }
  .scroll-words-row { animation: scroll-words linear both; animation-timeline: --words; }
} }
@keyframes scroll-words { from { transform: translateX(var(--from)); } to { transform: translateX(var(--to)); } }`;

export default function ScrollWords() {
  return (
    <section className="scroll-words overflow-x-clip bg-background py-12 text-foreground sm:py-16">
      <style>{CSS}</style>
      <h2 className="sr-only">What we draw</h2>
      {ROWS.map((row, index) => (
        <ul key={index} style={index ? { "--from": "-38%", "--to": "-4%" } : { "--from": "0%", "--to": "-34%" }} className="scroll-words-row flex w-max items-center gap-5 py-2 sm:gap-8">
          {/* The second half repeats the words, so the row never runs out. */}
          {[...row, ...row].map(({ word, photo }, place) => <li key={place} aria-hidden={place >= row.length} className="flex shrink-0 items-center gap-5 text-[17vw] font-semibold leading-none tracking-[-0.055em] sm:gap-8 sm:text-[11vw]"><span className={place % 3 === 1 ? "text-primary" : ""}>{word}</span><img src={photo} alt="" width={600} height={400} loading="lazy" className="h-[13vw] w-[22vw] rounded-full object-cover sm:h-[8vw] sm:w-[15vw]" /></li>)}
        </ul>
      ))}
    </section>
  );
}
