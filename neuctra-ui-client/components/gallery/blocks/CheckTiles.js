"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";

const STEPS = ["Shop", "Bag", "Pay", "Thanks"];
const TILE = "flex flex-col justify-between gap-8 overflow-hidden rounded-3xl p-6 sm:p-8";
const MOVE = "transition-all ease-out motion-reduce:transition-none";

export default function CheckTiles() {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  // The diagrams draw once, when the tiles come into view.
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), { rootMargin: "0px 0px -20% 0px" });
    watcher.observe(ref.current);
    return () => watcher.disconnect();
  }, []);

  return (
    <section id="checks" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <h2 className="max-w-3xl text-balance text-4xl font-bold leading-[1.02] tracking-tight text-foreground sm:text-6xl">A site can break in quiet ways</h2>
      <div ref={ref} className="mt-10 grid gap-3 text-foreground md:grid-cols-6">
        <div className={`${TILE} bg-foreground text-background md:col-span-4`}>
          <div><h3 className="text-2xl font-bold tracking-tight">It is up, but slow</h3><p className="mt-2 max-w-sm leading-7">We time every answer and tell you when a page gets slower than its own normal.</p></div>
          <svg viewBox="0 0 560 170" aria-hidden="true" className="w-full overflow-visible">
            {[30, 90, 150].map((y) => <path key={y} d={`M0 ${y}H560`} stroke="currentColor" strokeOpacity=".3" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" />)}
            <path d="M0 140C50 132 70 150 115 138S180 118 225 132 290 142 330 128 380 28 420 34 470 128 505 134 540 126 560 130" pathLength="100" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeDasharray="100 200" strokeDashoffset={seen ? 0 : 100} className={`${MOVE} duration-[1800ms]`} />
            <g className={`${MOVE} delay-1000 duration-500 ${seen ? "" : "opacity-0"}`}><circle cx="418" cy="32" r="13" className="fill-primary" /><text x="394" y="40" textAnchor="end" className="fill-current text-[24px] font-bold">1.9 s</text></g>
          </svg>
        </div>
        <div className={`${TILE} bg-muted md:col-span-2`}>
          <svg viewBox="0 0 160 160" aria-hidden="true" className="mx-auto w-44">
            <circle cx="80" cy="80" r="66" fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="16" />
            <circle cx="80" cy="80" r="66" pathLength="100" fill="none" className={`stroke-primary duration-[1600ms] ${MOVE}`} strokeWidth="16" strokeDasharray={seen ? "23 200" : "100 200"} transform="rotate(-90 80 80)" />
            <text x="80" y="86" textAnchor="middle" className="fill-current text-[44px] font-bold">21</text><text x="80" y="108" textAnchor="middle" className="fill-current text-[14px] font-semibold">days left</text>
          </svg>
          <div><h3 className="text-2xl font-bold tracking-tight">The certificate runs out</h3><p className="mt-2 leading-7">A reminder at 21, 7 and 1 day.</p></div>
        </div>
        <div className={`${TILE} bg-muted md:col-span-2`}>
          <div aria-hidden="true" className="grid grid-cols-7 gap-2">
            {Array.from({ length: 21 }, (_, night) => <span key={night} style={{ transitionDelay: `${night * 35}ms` }} className={`grid aspect-square place-items-center rounded-full duration-500 ${MOVE} ${seen ? "" : "scale-50"} ${night === 17 ? "bg-destructive font-bold text-destructive-foreground" : "bg-foreground"}`}>{night === 17 && "!"}</span>)}
          </div>
          <div><h3 className="text-2xl font-bold tracking-tight">A nightly job did not run</h3><p className="mt-2 leading-7">Backups and imports report in. Silence is the alarm.</p></div>
        </div>
        <div className={`${TILE} bg-muted md:col-span-4`}>
          <div><h3 className="text-2xl font-bold tracking-tight">Nobody can pay</h3><p className="mt-2 max-w-sm leading-7">A test buyer walks through your shop every five minutes, all the way to the thank-you page.</p></div>
          <div aria-hidden="true" className="relative flex justify-between">
            <span className="absolute inset-x-6 top-[1.375rem] h-1 bg-foreground/15" />
            <span className={`absolute inset-x-6 top-[1.375rem] h-1 origin-left bg-primary duration-[2400ms] ${MOVE} ${seen ? "" : "scale-x-0"}`} />
            {STEPS.map((step, index) => <span key={step} className="relative flex w-12 flex-col items-center gap-2 text-sm font-semibold"><span style={{ transitionDelay: `${index * 650}ms` }} className={`grid size-12 place-items-center rounded-full duration-300 ${MOVE} ${seen ? "bg-primary text-primary-foreground" : "bg-background"}`}><Check size={20} /></span>{step}</span>)}
          </div>
        </div>
        <div className="group relative min-h-80 overflow-hidden rounded-3xl md:col-span-6">
          <img src="/gallery/photos/network-cables.webp" alt="Blue and grey network cables in a numbered patch panel" width={1000} height={667} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-1000 group-hover:scale-105 motion-reduce:transform-none" />
          <div className="absolute inset-x-3 bottom-3 max-w-md rounded-2xl bg-background p-6"><h3 className="text-2xl font-bold tracking-tight">Everything behind the page</h3><p className="mt-2 leading-7">Ports, mail servers, DNS records and domains that are about to expire.</p></div>
        </div>
      </div>
    </section>
  );
}
