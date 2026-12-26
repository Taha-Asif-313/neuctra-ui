import Slot from "./slots";

// The heading stays while the list scrolls past it. On phones it is one column.
export default function SectionStickySplit() {
  return (
    <section className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
      <div className="h-fit lg:sticky lg:top-16">
        <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">The heading waits for you</h2>
        <p className="mt-5 max-w-sm leading-7 text-secondary">Scroll. This side stays in view until the last item has passed.</p>
      </div>
      <div className="space-y-5">
        {["First point", "Second point", "Third point", "Last point"].map((name) => <Slot key={name} name={name} note="Any height" className="min-h-72" />)}
      </div>
    </section>
  );
}
