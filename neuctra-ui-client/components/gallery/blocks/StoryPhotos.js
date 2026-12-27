import { Check } from "lucide-react";

const POINTS = ["The price is on paper before we start", "The same dentist from the first visit to the last", "If it can wait, we say so"];

export default function StoryPhotos() {
  return (
    <section className="mx-auto grid min-h-[clamp(36rem,calc(100svh-4.25rem),56rem)] max-w-7xl grid-rows-[1fr_auto] gap-6 px-4 py-3 text-foreground sm:px-6 sm:py-8 lg:grid-cols-2 lg:grid-rows-1 lg:gap-12">
      <div className="relative min-h-44">
        <img src="/gallery/photos/garden-room.webp" alt="A treatment room with a stone wall and a window onto a garden" width={1000} height={667} loading="lazy" className="absolute left-0 top-0 h-[84%] w-[86%] rounded-3xl object-cover" />
        <img src="/gallery/photos/dentist-bench.webp" alt="A dentist in green scrubs smiles beside a bright window" width={1000} height={667} loading="lazy" className="absolute bottom-0 right-0 h-[62%] w-[46%] rounded-3xl border-8 border-background object-cover" />
      </div>
      <div className="self-center">
        <h2 className="text-balance text-4xl font-semibold leading-[1.04] tracking-tight sm:text-6xl">Small on purpose</h2>
        <p className="mt-3 max-w-lg leading-7 sm:mt-6 sm:text-lg text-secondary">Four rooms, three dentists, and a door that opens onto the park. We could fit in more chairs. Then we would have less time for the person in yours.</p>
        <ul className="mt-5 grid gap-2 sm:mt-8 sm:gap-3">{POINTS.map((point) => <li key={point} className="flex items-center gap-4 rounded-2xl bg-muted p-2.5 font-medium leading-5 sm:p-4 sm:text-lg"><span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><Check size={18} /></span><span>{point}</span></li>)}</ul>
      </div>
    </section>
  );
}
