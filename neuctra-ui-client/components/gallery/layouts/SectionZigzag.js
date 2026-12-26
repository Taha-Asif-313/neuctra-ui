import Slot from "./slots";

const ROWS = ["What it does", "How it feels", "Why it lasts"];

// Text and visual swap sides on each row. In the source, text always comes first.
export default function SectionZigzag() {
  return (
    <section className="mx-auto max-w-6xl space-y-16 px-5 py-16 lg:space-y-24">
      {ROWS.map((title, index) => (
        <div key={title} className="grid items-center gap-8 lg:grid-cols-12">
          <div className={index % 2 ? "lg:col-span-4 lg:col-start-9 lg:row-start-1" : "lg:col-span-4"}>
            <h2 className="text-3xl font-semibold tracking-tight text-foreground">{title}</h2>
            <p className="mt-4 leading-7 text-secondary">Two or three short sentences. The visual carries the detail.</p>
          </div>
          <Slot name="Visual" note="7 of 12 columns" className={`min-h-72 ${index % 2 ? "lg:col-span-7 lg:col-start-1 lg:row-start-1" : "lg:col-span-7 lg:col-start-6"}`} />
        </div>
      ))}
    </section>
  );
}
