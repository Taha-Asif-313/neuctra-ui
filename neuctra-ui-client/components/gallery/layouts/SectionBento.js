import Slot from "./slots";

// Six columns, two rows. The first area is the one people should see first.
export default function SectionBento() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Bento grid</h2>
      <div className="mt-10 grid auto-rows-[minmax(11rem,auto)] gap-4 sm:grid-cols-2 lg:grid-cols-6">
        <Slot name="Main point" note="3 columns, 2 rows" className="bg-primary/15 sm:col-span-2 lg:col-span-3 lg:row-span-2" />
        <Slot name="Wide" note="3 columns" className="sm:col-span-2 lg:col-span-3" />
        <Slot name="Small" note="1 column" className="lg:col-span-1" />
        <Slot name="Medium" note="2 columns" className="lg:col-span-2" />
      </div>
    </section>
  );
}
