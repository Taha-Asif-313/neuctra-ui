"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { Button, Input } from "@neuctra/ui";
import { ArrowRight, Check, PhoneCall } from "lucide-react";
import { useMotionStill } from "@/components/patterns/MotionPreference";
import { useLoopingStages } from "@/components/patterns/useLoopingStages";
import World from "./uptimeWorld";
import { SCENES } from "./uptimeContent";

const SCENE_MS = 4200;
const spring = { type: "spring", stiffness: 170, damping: 22 };
const FAILED = { watch: [], down: ["dublin", "virginia"], call: ["dublin", "virginia", "tokyo", "saopaulo", "sydney"], fixed: [] };

/** 03:12:14, with each changed digit rolling up. */
function Clock({ time }) {
  return (
    <span aria-hidden="true" className="flex overflow-hidden text-5xl font-bold leading-none tabular-nums tracking-tight sm:text-7xl">
      {[...time].map((digit, index) => (
        <span key={index} className="relative inline-block overflow-hidden">
          <AnimatePresence initial={false} mode="popLayout"><motion.span key={digit} initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }} transition={{ ...spring, delay: index * 0.03 }} className="block">{digit}</motion.span></AnimatePresence>
        </span>
      ))}
    </span>
  );
}

/** The visitor's own shop. It breaks and comes back with the scenes. */
function Shop({ domain, broken }) {
  return (
    <motion.div animate={{ rotate: broken ? -2.5 : 0, y: broken ? 8 : 0 }} transition={spring} className="w-full overflow-hidden rounded-3xl bg-white text-[#0b1433]">
      <div className="flex h-10 items-center gap-2 px-4 text-xs font-semibold">
        <span className={`size-2.5 shrink-0 rounded-full transition-colors duration-500 ${broken ? "bg-(--alarm)" : "bg-(--signal)"}`} /><span className="truncate">{domain}</span>
      </div>
      <div className="relative aspect-[4/3] overflow-hidden">
        <img src="/gallery/photos/vases.webp" alt="" width={1200} height={800} fetchPriority="high" className={`size-full object-cover transition-[filter,transform] duration-700 ${broken ? "scale-105 grayscale" : ""}`} />
        <motion.div initial={false} animate={{ y: broken ? 0 : "101%" }} transition={spring} className="absolute inset-0 flex flex-col justify-end bg-(--alarm) p-4 text-[#2a0503] sm:p-5"><p className="text-4xl font-bold leading-none sm:text-5xl">503</p><p className="mt-2 text-xs font-semibold sm:text-sm">This page is not answering</p></motion.div>
      </div>
    </motion.div>
  );
}

function Handset({ scene, still }) {
  const ringing = scene === "call";
  return (
    <motion.div initial={false} animate={{ y: ringing || scene === "fixed" ? 0 : "115%" }} transition={spring} className="absolute bottom-0 right-0 w-[42%] max-w-48">
      <motion.div animate={ringing && !still ? { rotate: [0, -3, 3, -3, 3, 0] } : { rotate: 0 }} transition={ringing && !still ? { duration: 0.6, repeat: Infinity, repeatDelay: 0.9 } : { duration: 0.2 }} className={`flex aspect-[9/17] flex-col items-center justify-between rounded-[2rem] border-[6px] border-[#050a1e] p-4 text-center transition-colors duration-500 ${ringing ? "bg-(--signal) text-[#0b1433]" : "bg-white text-[#0b1433]"}`}>
        <span className="h-1.5 w-12 rounded-full bg-[#050a1e]" />
        <div><img src="/gallery/photos/person-2.webp" alt="" width={120} height={120} className="mx-auto size-14 rounded-full object-cover sm:size-16" /><p className="mt-3 text-sm font-bold sm:text-base">{ringing ? "Pingdeck" : "All clear"}</p><p className="mt-1 text-[11px] font-medium leading-4 sm:text-xs">{ringing ? "Your shop is down" : "Back after 7 min"}</p></div>
        <span className={`grid size-12 place-items-center rounded-full ${ringing ? "bg-[#0b1433] text-white" : "bg-(--signal)"}`}>{ringing ? <PhoneCall size={20} /> : <Check size={20} />}</span>
      </motion.div>
    </motion.div>
  );
}

export default function UptimeHero() {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.3 });
  const still = useMotionStill();
  const { stage, select } = useLoopingStages({ count: SCENES.length, durationMs: SCENE_MS, inView, reducedStage: 2 });
  const [domain, setDomain] = useState("yourshop.com");
  const [added, setAdded] = useState(false);
  const scene = SCENES[stage];

  const watch = (event) => {
    event.preventDefault();
    const typed = new FormData(event.currentTarget).get("site").trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    if (!typed) return;
    setDomain(typed);
    setAdded(true);
    select(0);
  };

  return (
    <section ref={ref} className="px-3 sm:px-4">
      <div className="relative mx-auto max-w-[88rem] overflow-hidden rounded-[2rem] bg-(--night) text-white sm:rounded-[2.75rem]">
        <div className="relative grid gap-12 p-6 pb-0 sm:p-12 sm:pb-0 lg:grid-cols-[1.08fr_1fr] lg:gap-8 lg:p-16 lg:pb-0">
          <div className="relative z-10 lg:pb-16">
            <h1 className="text-balance text-[min(13vw,3.1rem)] font-bold leading-[0.96] tracking-[-0.035em] sm:text-7xl xl:text-[5.6rem]">Know the minute your website goes down</h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-white/85">Pingdeck opens your site from five regions every ten seconds. When it really is down, one person gets a call. Everybody else sleeps.</p>
            <form onSubmit={watch} className="mt-8 flex max-w-lg flex-col gap-2 rounded-3xl bg-white p-2 text-[#0b1433] sm:flex-row sm:items-center sm:rounded-full">
              <Input name="site" label="Your web address" labelClassName="sr-only" placeholder="yourshop.com" autoComplete="url" spellCheck={false} required wrapperClassName="flex-1" inputClassName="h-12! rounded-full! border-0! bg-white! px-5! text-base! text-[#0b1433]! placeholder:text-[#4d5674]!" />
              <Button type="submit" size="lg" className="h-12 rounded-full bg-(--brand) font-semibold text-white hover:bg-(--night)" iconAfter={<ArrowRight size={17} aria-hidden="true" />}>Watch my site</Button>
            </form>
            <p role="status" className="mt-4 text-sm font-medium text-white/85">{added ? `Now playing with ${domain}. This is a demo, so nothing is really checked.` : "Free for three sites. No card needed."}</p>
          </div>

          <div className="relative z-10 min-h-[24rem] sm:min-h-[38rem] lg:min-h-[35rem]">
            <Clock time={scene.time} />
            <World names={false} failed={FAILED[scene.id]} label="World map with five regions checking one site" className="mt-6 sm:mt-8" />
            <div className="absolute bottom-4 left-0 w-[62%] sm:bottom-6 sm:max-w-80"><Shop domain={domain} broken={stage === 1 || stage === 2} /></div>
            <Handset scene={scene.id} still={still} />
          </div>
        </div>

        {/* The film's chapters. Each bar fills while its scene plays. */}
        <ol className="relative z-20 grid grid-cols-2 gap-2 bg-(--night) p-4 sm:p-6 lg:grid-cols-4">
          {SCENES.map(({ id, label, text }, index) => (
            <li key={id}>
              <button type="button" onClick={() => select(index)} aria-current={index === stage ? "step" : undefined} className={`relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-3xl p-4 text-left transition-colors duration-500 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-white sm:p-5 ${index === stage ? "bg-(--brand)" : "bg-white/8 hover:bg-white/14"}`}>
                {index === stage && !still && inView && <motion.span key={stage} aria-hidden="true" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: SCENE_MS / 1000, ease: "linear" }} className="absolute inset-x-0 bottom-0 h-1.5 origin-left bg-white" />}
                <span className="block font-bold">{label}</span><span className="mt-1 hidden text-sm leading-5 text-white/90 sm:block">{text}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
