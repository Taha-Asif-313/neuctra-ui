"use client";

import { useEffect, useState } from "react";
import { Button, Input } from "@neuctra/ui";
import { ArrowRight, Check, Pause, PhoneCall, Play } from "lucide-react";

// The film: one bad night in four scenes. "failed" is how many of the five regions cannot reach the site.
const SCENES = [
  { label: "Watching", clock: "03:12:04", text: "Five regions open your site every ten seconds.", failed: 0 },
  { label: "It breaks", clock: "03:12:14", text: "The checkout stops answering. Two regions agree.", failed: 2 },
  { label: "One call", clock: "03:12:39", text: "Eli is on duty, so only one phone rings.", failed: 5 },
  { label: "Back up", clock: "03:19:20", text: "Fixed in seven minutes. The shop opens as normal.", failed: 0 },
];
const SCENE_MS = 4200;

// Land as a grid of dots, one hex number per row, made from Natural Earth (public domain).
const LAND = `2a807ff80000180fc0c00 1fa781fe00000447ffc600 fffd4f60fe001f81dfffffff fffffe78e0c0777fffffffff fffff040c000efffffffffec 207ff078000067fffffff820 3ffefc000c1ffffffff060 1ffffe0005fffffffff800 ffff10007fffffffff800 fffe000035c7ffffff600 fffc0000cabffffffc400 fff80000b83ffffff4800 3ff00000fc0ffffff2000 3f100001fffffffff0000 e000003ffff9fffe0000 6080007fff7e7efc0000 7cf0003fffbc3cf80000 e00007ffff010700000 200003fffd010100000 fc001ffff008000000 7f00007fe000620000 ff00007fc0002f8000 ffe0007f8000375c00 fff8003f8000180600 fff0003f8000000000 7fe0003f8000007000 3fe0007fb00000fe01 1fe0003f300003ff00 1f80003f200003ff80 3f80001e000003ff80 3f00001c000003df80 3c0000000000000702 380000000000000002`.split(" ");
const DOTS = LAND.map((row, y) => [...BigInt(`0x${row}`).toString(2).padStart(97, "0")].map((dot, x) => (dot === "1" ? `M${x * 10 + 5} ${y * 10 + 5}h0` : "")).join("")).join("");
const SITE = [561, 155];
const REGIONS = [[455, 69], [255, 111], [858, 116], [341, 280], [888, 308]]; // Dublin, Virginia, Tokyo, São Paulo, Sydney

const KEYFRAMES = `
@keyframes film-fill { from { transform: scaleX(0) } }
@keyframes film-send { from { stroke-dashoffset: 12 } to { stroke-dashoffset: -100 } }
@keyframes film-ring { 0%, 40%, 100% { rotate: 0deg } 8%, 24% { rotate: -3deg } 16%, 32% { rotate: 3deg } }
@media (prefers-reduced-motion: reduce) { .film * { animation: none !important; transition: none !important } }`;

/** Each digit is a strip of ten that slides to the right one. */
function Clock({ time }) {
  return (
    <p aria-hidden="true" className="flex text-5xl font-bold leading-none tabular-nums tracking-tight sm:text-7xl">
      {[...time].map((digit, index) => (digit === ":" ? <span key={index}>:</span> : (
        <span key={index} className="block h-[1em] overflow-hidden"><span className="block transition-transform duration-700 ease-out" style={{ transform: `translateY(-${digit * 10}%)` }}>{Array.from({ length: 10 }, (_, value) => <span key={value} className="block h-[1em]">{value}</span>)}</span></span>
      )))}
    </p>
  );
}

export default function FilmHero() {
  const [stage, setStage] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [site, setSite] = useState("yourshop.com");
  const { clock, failed } = SCENES[stage];
  const broken = failed > 0;
  const ringing = failed === REGIONS.length;

  useEffect(() => {
    if (!playing) return undefined;
    // With reduced motion the film does not play: it opens on the scene that shows the most.
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => { setStage(still ? 2 : (stage + 1) % SCENES.length); if (still) setPlaying(false); }, still ? 0 : SCENE_MS);
    return () => clearTimeout(timer);
  }, [stage, playing]);

  const watch = (event) => {
    event.preventDefault();
    const typed = new FormData(event.currentTarget).get("site").trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    if (!typed) return;
    setSite(typed);
    setStage(0);
    setPlaying(true);
  };

  return (
    <section className="film p-3">
      <style>{KEYFRAMES}</style>
      <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-foreground text-background">
        <div className="grid gap-12 p-6 pb-0 sm:p-12 sm:pb-0 lg:grid-cols-[1.08fr_1fr] lg:gap-8">
          <div className="lg:pb-14">
            <h1 className="text-balance text-5xl font-bold leading-[0.98] tracking-tight sm:text-7xl">Know the minute your website goes down</h1>
            <p className="mt-6 max-w-lg text-lg leading-8">Pingdeck opens your site from five regions every ten seconds. When it really is down, one person gets a call. Everybody else sleeps.</p>
            <form onSubmit={watch} className="mt-8 flex max-w-lg flex-col gap-2 rounded-3xl bg-background p-2 text-foreground sm:flex-row sm:items-center">
              <Input name="site" label="Your web address" labelClassName="sr-only" placeholder="yourshop.com" autoComplete="url" spellCheck={false} required wrapperClassName="flex-1" inputClassName="h-12! rounded-2xl! border-0! bg-background! px-4! text-base!" />
              <Button type="submit" size="lg" className="h-12 rounded-2xl" iconAfter={<ArrowRight size={17} aria-hidden="true" />}>Watch my site</Button>
            </form>
            <p className="mt-4 text-sm font-medium">Free for three sites. No card needed.</p>
          </div>

          <div role="img" aria-label="A website breaks at night, one phone rings, and the site comes back" className="relative min-h-96 sm:min-h-[36rem] lg:min-h-[33rem]">
            <Clock time={clock} />
            <svg viewBox="0 0 970 335" aria-hidden="true" className="mt-7 w-full overflow-visible">
              <path d={DOTS} fill="none" stroke="currentColor" strokeWidth="4.6" strokeLinecap="round" opacity=".28" />
              {REGIONS.map(([x, y], index) => {
                const bad = index < failed;
                const line = `M${x} ${y}Q${(x + SITE[0]) / 2} ${Math.min(y, SITE[1]) - 60} ${SITE[0]} ${SITE[1]}`;
                return (
                  <g key={x} className={`transition-colors duration-500 ${bad ? "text-destructive" : ""}`}>
                    <path d={line} fill="none" stroke="currentColor" strokeWidth="2.5" opacity=".6" strokeDasharray={bad ? "5 8" : undefined} />
                    {playing && <path d={line} pathLength="100" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeDasharray="12 200" strokeDashoffset="12" style={{ animation: `film-send 2.2s ${index * 0.35}s ease-in-out infinite` }} />}
                    <circle cx={x} cy={y} r="10" fill="currentColor" />
                  </g>
                );
              })}
              <circle cx={SITE[0]} cy={SITE[1]} r="17" fill="currentColor" /><circle cx={SITE[0]} cy={SITE[1]} r="10" className={`transition-colors duration-500 ${broken ? "fill-destructive" : "fill-primary"}`} />
            </svg>

            <div className={`absolute bottom-6 left-0 w-[62%] max-w-80 overflow-hidden rounded-3xl bg-background text-foreground transition-transform duration-500 ${broken ? "translate-y-2 -rotate-2" : ""}`}>
              <p className="flex h-10 items-center gap-2 px-4 text-xs font-semibold"><span className={`size-2.5 shrink-0 rounded-full transition-colors duration-500 ${broken ? "bg-destructive" : "bg-primary"}`} /><span className="truncate">{site}</span></p>
              <div className="relative aspect-[4/3] overflow-hidden">
                <img src="/gallery/photos/vases.webp" alt="" width={1200} height={800} fetchPriority="high" className="size-full object-cover" />
                <div className={`absolute inset-0 flex flex-col justify-end bg-destructive p-4 text-destructive-foreground transition-transform duration-500 ease-out ${broken ? "" : "translate-y-full"}`}><p className="text-4xl font-bold leading-none">503</p><p className="mt-2 text-xs font-semibold sm:text-sm">This page is not answering</p></div>
              </div>
            </div>

            <div className="absolute inset-y-0 right-0 w-[42%] max-w-48 overflow-hidden">
              <div className={`absolute inset-x-0 bottom-2 transition-transform duration-700 ease-out ${ringing || stage === 3 ? "" : "translate-y-[115%]"}`}>
                <div style={ringing && playing ? { animation: "film-ring 1.6s infinite" } : undefined} className={`m-2 flex aspect-[9/17] flex-col items-center justify-between rounded-3xl p-4 text-center transition-colors duration-500 ${ringing ? "bg-primary text-primary-foreground" : "bg-background text-foreground"}`}>
                  <span className="h-1.5 w-12 rounded-full bg-current" />
                  <div><img src="/gallery/photos/person-2.webp" alt="" width={120} height={120} className="mx-auto size-14 rounded-full object-cover" /><p className="mt-3 text-sm font-bold leading-5 sm:text-lg">{ringing ? "Your shop is down" : "All clear again"}</p></div>
                  <span className={`grid size-12 place-items-center rounded-full ${ringing ? "bg-background text-foreground" : "bg-primary text-primary-foreground"}`}>{ringing ? <PhoneCall size={20} aria-hidden="true" /> : <Check size={20} aria-hidden="true" />}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-stretch gap-2 p-3 sm:p-6">
          <button type="button" aria-label={playing ? "Pause the film" : "Play the film"} onClick={() => setPlaying(!playing)} className="grid w-12 shrink-0 cursor-pointer place-items-center rounded-2xl bg-background text-foreground focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-background">{playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}</button>
          <ol className="grid flex-1 grid-cols-2 gap-2 lg:grid-cols-4">
            {SCENES.map((scene, index) => (
              <li key={scene.label}>
                <button type="button" aria-current={index === stage ? "step" : undefined} onClick={() => { setStage(index); setPlaying(false); }} className={`relative flex size-full cursor-pointer flex-col overflow-hidden rounded-2xl p-4 text-left transition-colors duration-500 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary ${index === stage ? "bg-background text-foreground" : "bg-background/10 hover:bg-background/20"}`}>
                  <span className="font-bold">{scene.label}</span><span className="mt-1 text-sm leading-5 max-sm:hidden">{scene.text}</span>
                  {index === stage && playing && <span aria-hidden="true" style={{ animation: `film-fill ${SCENE_MS}ms linear` }} className="absolute inset-x-0 bottom-0 h-1.5 origin-left bg-primary" />}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
