import { ArrowRight } from "lucide-react";

export default function SleepCta() {
  return (
    <section className="mx-auto max-w-7xl p-3">
      <div className="group relative flex flex-col overflow-hidden rounded-3xl bg-foreground lg:min-h-[42rem] lg:items-end lg:justify-end">
        <div className="aspect-[4/3] overflow-hidden sm:aspect-[2/1] lg:absolute lg:inset-0 lg:aspect-auto"><img src="/gallery/photos/sleeping-cat.webp" alt="A cat asleep under a white duvet" width={1200} height={810} loading="lazy" className="size-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105 motion-reduce:transform-none" /></div>
        <div className="relative w-full rounded-3xl bg-foreground p-7 text-background sm:p-12 lg:m-5 lg:max-w-md">
          <h2 className="text-balance text-5xl font-bold leading-[0.98] tracking-tight sm:text-6xl">Good night. We have got this.</h2>
          <a href="#top" className="mt-8 inline-flex min-h-13 items-center gap-2 rounded-full bg-background px-7 font-bold text-foreground focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-background"><span>Watch my site</span><ArrowRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none" /></a>
        </div>
      </div>
    </section>
  );
}
