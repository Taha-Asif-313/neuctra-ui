import FadeContent from "@/components/FadeContent";
import SectionHeading from "@/components/landing/SectionHeading";
import LazyImage from "@/components/home/LazyImage";

const STEPS = [
  ["Pick a starting point", "Begin with a ready-made shop, software or app layout, or with an empty page."],
  ["Drag in what you need", "Add sections and components, edit the text, then choose your colours, font and corners."],
  ["Download the code", "Take the finished project with you. It is yours to host and change."],
];

export default function VisualBuilder() {
  return (
    <section
      aria-labelledby="home-builder-heading"
      className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:py-28 md:px-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] xl:px-0"
    >
      <LazyImage
        src="/assets/studio-builder.webp"
        alt="A page editor: a card is being dragged from a library of components into an empty slot on the page."
        width={860}
        height={720}
        className="w-full max-lg:order-last"
      />
      <div>
        <SectionHeading
          id="home-builder-heading"
          center={false}
          eyebrow="Visual builder"
          title="Prefer to build by hand?"
          text="Studio also has a drag-and-drop builder. No AI and no code needed."
        />
        <FadeContent data-fade duration={0.6} stagger={0.08} className="mt-8 divide-y divide-border border-y border-border">
          {STEPS.map(([title, text], index) => (
            <div key={title} className="flex gap-5 py-5">
              <span aria-hidden="true" className="font-mono text-sm leading-7 text-primary">{index + 1}</span>
              <div>
                <h3 className="text-lg font-semibold text-foreground">{title}</h3>
                <p className="mt-1 leading-7 text-secondary">{text}</p>
              </div>
            </div>
          ))}
        </FadeContent>
      </div>
    </section>
  );
}
