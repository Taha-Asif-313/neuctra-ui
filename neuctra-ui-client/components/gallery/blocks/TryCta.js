import { MapPin } from "lucide-react";

// The two lines pass each other over the photo as the section goes by.
const CSS = `
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .try-frame { view-timeline: --try; animation: try-frame linear both; animation-timeline: view(); animation-range: entry 0% entry 100%; }
  .try-line { animation: try-line linear both; animation-timeline: --try; }
} }
@keyframes try-frame { from { transform: scale(.88); } }
@keyframes try-line { from { transform: translateX(var(--from)); } to { transform: translateX(var(--to)); } }`;

export default function TryCta() {
  return (
    <section id="visit" className="@container scroll-mt-18 overflow-x-clip px-3 py-6 sm:px-5">
      <style>{CSS}</style>
      <div className="try-frame relative isolate flex min-h-[38rem] flex-col justify-between overflow-clip rounded-[2.5rem] bg-[#7d3f5c] p-3 text-white @4xl:min-h-[clamp(34rem,calc(100svh-7rem),48rem)] @4xl:p-5">
        <img src="/gallery/photos/store-pair.webp" alt="A woman and a bearded man standing back to back, both in headphones" width={1500} height={1000} loading="lazy" className="absolute inset-0 -z-10 size-full object-cover object-[72%_50%]" />
        <h2 className="pt-6 text-[clamp(3rem,11cqw,9.5rem)] font-semibold leading-[0.9] tracking-[-0.05em] @4xl:pl-6"><span className="try-line block" style={{ "--from": "0%", "--to": "9%" }}>Come and</span> <span className="try-line block" style={{ "--from": "12%", "--to": "-1%" }}>try them.</span></h2>
        <div className="flex flex-wrap items-center justify-between gap-5 rounded-[2rem] bg-primary p-6 text-primary-foreground @4xl:max-w-xl">
          <p className="flex items-start gap-3 text-lg leading-7"><MapPin size={22} aria-hidden="true" className="mt-0.5 shrink-0" /><span><span className="block font-semibold">40 Socket Street</span>Every day, 10 to 7. Bring your own music.</span></p>
          <a href="#shop" className="inline-flex min-h-14 items-center rounded-full bg-foreground px-7 font-semibold text-background transition-transform duration-300 hover:scale-105 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground motion-reduce:transform-none">Or shop from here</a>
        </div>
      </div>
    </section>
  );
}
