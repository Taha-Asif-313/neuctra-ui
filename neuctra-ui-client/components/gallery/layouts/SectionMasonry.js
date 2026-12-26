import Slot from "./slots";

const HEIGHTS = ["min-h-64", "min-h-36", "min-h-48", "min-h-80", "min-h-52", "min-h-40", "min-h-60", "min-h-44", "min-h-56"];

// CSS columns: items flow down, then across. Use it when reading order is loose.
export default function SectionMasonry() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Masonry</h2>
      <div className="mt-10 gap-4 sm:columns-2 lg:columns-3">
        {HEIGHTS.map((height, index) => <Slot key={index} name={`Item ${index + 1}`} note="Keeps its own height" className={`mb-4 break-inside-avoid ${height}`} />)}
      </div>
    </section>
  );
}
