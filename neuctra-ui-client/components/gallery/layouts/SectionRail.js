import Slot from "./slots";

// A row that scrolls sideways and runs off the right edge, so people see there is more.
export default function SectionRail() {
  return (
    <section className="overflow-hidden py-16">
      <h2 className="mx-auto max-w-6xl px-5 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Edge rail</h2>
      <div role="region" aria-label="Items" tabIndex={0} className="mt-10 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-6 focus-visible:outline-2 focus-visible:outline-primary lg:scroll-px-[max(1.25rem,calc((100vw-70rem)/2))] lg:px-[max(1.25rem,calc((100vw-70rem)/2))]">
        {Array.from({ length: 7 }, (_, index) => <Slot key={index} name={`Card ${index + 1}`} note="Snaps to the left edge" className="min-h-96 w-72 shrink-0 snap-start sm:w-80" />)}
      </div>
    </section>
  );
}
