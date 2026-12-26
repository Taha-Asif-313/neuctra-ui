"use client";

import { motion } from "framer-motion";
import { useMotionPreference, useMotionStill } from "@/components/patterns/MotionPreference";

// One set of blocks that rearranges itself into a website, a phone app or a system diagram.
// Each box is [left, top, width, height] in % of a 4:3 canvas, then its corner radius in px.
const LAYOUTS = {
  site: {
    frame: [2, 3, 96, 94, 12],
    brand: [7, 7.5, 40, 5, 4], action: [81, 7, 12, 6, 5],
    title: [7, 24, 38, 7, 4], text: [7, 34, 28, 7, 4],
    photo: [53, 20, 40, 36, 8], button: [7, 48, 16, 7, 5],
    one: [7, 64, 27, 20, 8], two: [36.5, 64, 27, 20, 8], three: [66, 64, 27, 20, 8],
    foot: [7, 88, 86, 4, 3],
  },
  app: {
    frame: [33, 2, 34, 96, 22],
    brand: [37, 9, 18, 5, 4], action: [58, 8, 5, 6.7, 20],
    title: [37, 19, 26, 5, 4], text: [37, 27, 17, 3.5, 4],
    photo: [37, 34, 26, 20, 8], button: [40, 45, 12, 5.5, 5],
    one: [37, 57, 26, 7.5, 6], two: [37, 67, 26, 7.5, 6], three: [37, 77, 26, 7.5, 6],
    foot: [37, 89, 26, 4, 8],
  },
  architecture: {
    frame: [2, 3, 96, 94, 12],
    brand: [7, 7.5, 60, 5, 4], action: [89, 8, 4, 5.3, 20],
    title: [6, 44, 19, 16, 8], text: [31, 20, 19, 16, 8],
    photo: [31, 68, 19, 16, 8], button: [31, 44, 19, 16, 8],
    one: [56, 20, 17, 16, 8], two: [56, 44, 17, 16, 8], three: [56, 68, 17, 16, 8],
    foot: [79, 44, 15, 16, 8],
  },
};
const BLOCKS = ["brand", "action", "title", "text", "photo", "button", "one", "two", "three", "foot"];
const SOLID = ["action", "button"];
const BONES = { site: ["brand", "title", "text", "foot"], app: ["brand", "title", "text"], architecture: ["brand"] };
// A headline takes the room of both text lines once there are words for it.
const HEADLINE = { site: [7, 18, 43, 27, 4], app: [37, 17, 26, 15, 4] };
const EDGES = ["M25 52H31", "M25 52C28 52 28 28 31 28", "M25 52C28 52 28 76 31 76", "M50 52H56", "M50 28H56", "M50 76H56", "M50 52C53 52 53 28 56 28", "M50 52C53 52 53 76 56 76", "M73 52H79"];
const SPRING = { type: "spring", stiffness: 170, damping: 23 };
const place = ([left, top, width, height, borderRadius]) => ({ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%`, borderRadius });

/** A small line drawing of a project. `words` puts text in blocks by name; `done` sends one wave through them, `working` a wave every few seconds. Spans, so it can sit in a button. */
export default function Sketch({ kind = "site", words = {}, done = false, working = false, frame = true, className = "" }) {
  const { reduced } = useMotionPreference();
  const still = useMotionStill();
  const layout = LAYOUTS[kind];
  const wave = done || (working && !still);
  const move = reduced ? { duration: 0 } : SPRING;
  return (
    <span aria-hidden="true" className={`relative block aspect-[4/3] [container-type:inline-size] ${className}`}>
      {frame && <motion.span className={`absolute box-border block border bg-background transition-colors duration-500 ${kind === "app" ? "border-foreground" : "border-border"}`} initial={false} animate={place(layout.frame)} transition={move} />}
      <motion.svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full fill-none" initial={false} animate={{ opacity: kind === "architecture" ? 1 : 0 }} transition={{ duration: 0.3, delay: kind === "architecture" && !reduced ? 0.35 : 0 }}>
        {EDGES.map((d) => (
          <g key={d}>
            <path d={d} vectorEffect="non-scaling-stroke" className="stroke-border" />
            {!still && kind === "architecture" && <path d={d} vectorEffect="non-scaling-stroke" className="nx-flow stroke-primary" />}
          </g>
        ))}
      </motion.svg>
      {BLOCKS.map((name, index) => {
        const word = words[name];
        const headline = name === "title" && word && HEADLINE[kind];
        const bone = BONES[kind].includes(name);
        const hidden = name === "text" && words.title && HEADLINE[kind];
        const look = SOLID.includes(name)
          ? "bg-primary text-primary-foreground"
          : bone
            ? word ? "text-foreground" : "bg-border"
            : `border bg-card text-foreground ${word ? "border-primary" : "border-border"}`;
        return (
          <motion.span
            key={name}
            className={`absolute flex items-center overflow-hidden transition-colors duration-300 ${bone ? "" : "justify-center px-[1cqw] text-center"} ${look}`}
            initial={reduced ? false : { opacity: 0, scale: 0.6, ...place(layout[name]) }}
            // Bones are drawn shorter than the words that may replace them.
            animate={{ ...place(headline || (name === "brand" && !word ? [...layout.brand.slice(0, 2), 14, 4, 4] : layout[name])), opacity: hidden ? 0 : 1, scale: wave ? [1, 1.07, 1] : 1 }}
            transition={{ ...move, delay: reduced ? 0 : index * 0.02, scale: wave ? { duration: 0.5, delay: index * 0.06, ...(working && { repeat: Infinity, repeatDelay: 1.8 }) } : move }}
          >
            {word && (
              <span className={`${headline ? `line-clamp-3 font-semibold leading-tight ${kind === "app" ? "text-[2.6cqw]" : "text-[4.4cqw]"}` : bone ? "truncate text-[2.8cqw] font-semibold leading-none" : "line-clamp-2 text-[2.4cqw] font-medium leading-tight"}`}>{word}</span>
            )}
          </motion.span>
        );
      })}
    </span>
  );
}
