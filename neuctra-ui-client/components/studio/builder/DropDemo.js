"use client";

import { motion } from "framer-motion";
import { MousePointer2 } from "lucide-react";
import { useMotionPreference } from "@/components/patterns/MotionPreference";
import { useLoopingStages } from "@/components/patterns/useLoopingStages";

// [left, top, width, height] in % of the scene: where each part waits, and where it lands on the page.
const PARTS = [
  { tray: [3, 8, 20, 24], page: [36, 20, 58, 28] },
  { tray: [3, 38, 20, 24], page: [36, 52, 58, 22] },
  { tray: [3, 68, 20, 24], page: [36, 78, 58, 13] },
];
const box = ([left, top, width, height]) => ({ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` });
const middle = ([left, top, width, height]) => ({ left: `${left + width / 2}%`, top: `${top + height / 2}%` });
const INSIDE = [
  <span key="hero" className="flex w-full items-center gap-[8%] px-[8%]"><span className="flex-1 space-y-1"><span className="block h-1.5 rounded-full bg-border" /><span className="block h-1.5 w-2/3 rounded-full bg-border" /><span className="block h-2 w-1/3 rounded-sm bg-primary" /></span><span className="aspect-square h-6 rounded-sm bg-border" /></span>,
  <span key="cards" className="flex w-full gap-[6%] px-[8%]">{[0, 1, 2].map((n) => <span key={n} className="h-5 flex-1 rounded-sm bg-border" />)}</span>,
  <span key="cta" className="flex w-full items-center justify-between px-[8%]"><span className="h-1.5 w-1/2 rounded-full bg-border" /><span className="h-2.5 w-1/5 rounded-sm bg-primary" /></span>,
];

/** The builder in miniature: a pointer carries three parts from the tray onto a page, then starts over. */
export default function DropDemo({ className = "" }) {
  const { reduced } = useMotionPreference();
  // Even stages reach for a part, odd ones drop it; the last holds the finished page.
  const { stage } = useLoopingStages({ count: 7, durationMs: 850, lastHoldMs: 1400, reducedStage: 6 });
  const move = reduced ? { duration: 0 } : { type: "spring", stiffness: 110, damping: 18 };
  const part = PARTS[Math.floor(stage / 2)];
  const pointer = !part ? { left: "88%", top: "94%" } : middle(stage % 2 ? part.page : part.tray);
  return (
    <div aria-hidden="true" className={`relative ${className}`}>
      <span className="absolute left-[30%] top-[3%] h-[94%] w-[68%] rounded-xl border border-border bg-background">
        <span className="flex h-[14%] items-center gap-1 border-b border-border px-3">{[0, 1, 2].map((n) => <span key={n} className="size-1.5 rounded-full bg-border" />)}</span>
      </span>
      {PARTS.flatMap(({ tray, page }, index) => [tray, page].map((spot, n) => <span key={`${index}-${n}`} className="absolute rounded-md border border-dashed border-border" style={box(spot)} />))}
      {PARTS.map(({ tray, page }, index) => {
        const landed = stage > index * 2;
        const held = stage === index * 2 + 1;
        return (
          <motion.span key={index} className={`absolute flex items-center overflow-hidden rounded-md border bg-card transition-colors duration-300 ${held ? "z-10 border-primary" : "border-border"}`} initial={false} animate={box(landed ? page : tray)} transition={move}>
            {INSIDE[index]}
          </motion.span>
        );
      })}
      <motion.span className="absolute z-20 text-foreground" initial={false} animate={{ ...pointer, scale: stage % 2 ? 0.85 : 1 }} transition={move}>
        <MousePointer2 size={20} className="fill-background" />
      </motion.span>
    </div>
  );
}
