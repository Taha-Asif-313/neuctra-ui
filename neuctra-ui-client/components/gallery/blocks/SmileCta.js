import { ArrowRight } from "lucide-react";

export default function SmileCta() {
  return (
    <section className="mx-auto max-w-7xl p-3">
      <div className="group relative flex min-h-[clamp(34rem,calc(100svh-5.75rem),54rem)] flex-col overflow-hidden rounded-3xl bg-primary text-primary-foreground">
        <div className="relative flex-1 overflow-hidden"><img src="/gallery/photos/man-smile.webp" alt="A young man in a white shirt with a wide smile" width={1000} height={667} loading="lazy" className="absolute inset-0 size-full object-cover object-top transition-transform duration-1000 ease-out group-hover:scale-105 motion-reduce:transform-none" /></div>
        <div className="relative flex flex-wrap items-end justify-between gap-8 -mt-8 rounded-t-3xl bg-primary p-7 sm:p-10">
          <h2 className="max-w-3xl text-balance text-4xl font-semibold leading-[1.02] tracking-tight sm:text-6xl">It has been a while? Nobody here will tell you off.</h2>
          <a href="#book" className="inline-flex min-h-14 items-center gap-2 rounded-full bg-background px-8 text-lg font-semibold text-foreground focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground"><span>Book a visit</span><ArrowRight size={20} aria-hidden="true" className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none" /></a>
        </div>
      </div>
    </section>
  );
}
