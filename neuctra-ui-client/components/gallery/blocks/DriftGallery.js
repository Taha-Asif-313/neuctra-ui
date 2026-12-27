const COLUMNS = [
  [["/gallery/photos/screen-print.webp", "A man in a pink hoodie pulls a screen print"], ["/gallery/photos/stool.webp", "A pale wooden stool against a blue wall"], ["/gallery/photos/drawing-hands.webp", "Hands draw a plan with a pencil and a ruler"]],
  [["/gallery/photos/letterpress.webp", "An old printing press under two posters"], ["/gallery/photos/studio-build.webp", "Two men fold paper at a wooden table"], ["/gallery/photos/ceramics.webp", "Plain cups and a tall jar on a white shelf"]],
  [["/gallery/photos/print-frame.webp", "A printing frame with yellow ink next to red paper"], ["/gallery/photos/studio-listen.webp", "Two men look at a laptop and a notebook together"], ["/gallery/photos/workshop.webp", "Tape, scissors and knives laid out on a blue table"]],
];
const SHAPES = ["aspect-[4/5]", "aspect-[4/3]", "aspect-square"];
// Every column moves at its own speed while you scroll past.
const CSS = `
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .drift { view-timeline: --drift; }
  .drift-column { animation: drift-column linear both; animation-timeline: --drift; }
} }
@keyframes drift-column { from { transform: translateY(var(--from)); } to { transform: translateY(var(--to)); } }`;
const PATHS = [{ "--from": "0%", "--to": "-30%" }, { "--from": "-34%", "--to": "-4%" }, { "--from": "-4%", "--to": "-36%" }];

export default function DriftGallery() {
  return (
    <section className="mx-auto max-w-7xl px-3 py-16 text-foreground sm:px-6 sm:py-24">
      <style>{CSS}</style>
      <div className="drift relative h-[clamp(34rem,calc(100svh-6rem),52rem)] overflow-clip rounded-3xl bg-muted">
        <div className="grid grid-cols-2 items-start gap-2 p-2 sm:grid-cols-3 sm:gap-3 sm:p-3">
          {COLUMNS.map((photos, index) => <ul key={index} style={PATHS[index]} className={`drift-column grid gap-2 sm:gap-3 ${index === 2 ? "max-sm:hidden" : ""}`}>{photos.map(([photo, alt], place) => <li key={photo}><img src={photo} alt={alt} width={1100} height={900} loading="lazy" className={`w-full rounded-2xl object-cover ${SHAPES[(index + place) % SHAPES.length]}`} /></li>)}</ul>)}
        </div>
        <div className="absolute bottom-3 left-3 right-3 max-w-lg rounded-2xl bg-background p-6 sm:p-8"><h2 className="text-balance text-4xl font-semibold leading-[0.98] tracking-[-0.04em] sm:text-5xl">The table is never tidy</h2><p className="mt-3 text-lg leading-7 text-secondary">Ink, glue, card and one good knife. Come by on a Friday and see what is on it.</p></div>
      </div>
    </section>
  );
}
