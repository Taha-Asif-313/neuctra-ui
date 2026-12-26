"use client";

import { useRef } from "react";
import { motion, useTransform } from "framer-motion";
import { ArrowRight, Check, X } from "lucide-react";
import SectionHeading from "./SectionHeading";
import { useScrub } from "./useScrub";

// Each part is scrubbed by its own position, so it changes while it is on
// screen: the picture wipes as it crosses the middle, and each row flips from
// problem to fix as it rises past the lower third.
const WIPE_OFFSET = ["start 75%", "end 45%"];
const ROW_OFFSET = ["start 85%", "start 60%"];

const ROWS = [
  {
    problem: "Rebuilding the same pieces",
    fix: "Ready-made components",
    detail: "Buttons, forms, tables, and popups, already built.",
  },
  {
    problem: "Screens that do not match",
    fix: "One shared design system",
    detail: "The same colors, spacing, and dark mode on every screen.",
  },
  {
    problem: "Hours of project setup",
    fix: "One-command setup",
    detail: "npx @neuctra/ui-cli init",
    code: true,
  },
  {
    problem: "Forgotten mobile and empty screens",
    fix: "Responsive parts for every state",
    detail: "Loading, empty, and error states are included.",
  },
  {
    problem: "AI tools that guess",
    fix: "AI that reads the real docs",
    detail: "Your assistant checks real components before it writes.",
  },
];

export default function UntangleSection() {
  return (
    <section
      id="untangle"
      className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8"
    >
      <SectionHeading
        eyebrow="The problem"
        title="Every project starts with the same mess"
        text="Almost every app needs the same buttons, forms, and tables. Neuctra UI turns that repeated work into one clean starting point."
      />

      <div className="mx-auto mt-12 max-w-5xl overflow-hidden rounded-2xl border border-border bg-card"
      >
        <MessToOrder />

        <div className="hidden grid-cols-2 border-t border-border sm:grid">
          <p className="px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Without
          </p>
          <p className="border-l border-border px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            With Neuctra UI
          </p>
        </div>

        <ol>
          {ROWS.map((row, index) => (
            <Row key={row.problem} row={row} />
          ))}
        </ol>
      </div>
    </section>
  );
}

/**
 * The same scene twice: tangled and grey, then organised with the brand
 * color. Scrolling wipes the second over the first, left to right.
 */
function MessToOrder() {
  const ref = useRef(null);
  const { progress } = useScrub(ref, WIPE_OFFSET);
  const reveal = useTransform(progress, [0, 1], [0, 100]);
  const clipPath = useTransform(reveal, (value) => `inset(0 ${100 - value}% 0 0)`);
  const edge = useTransform(reveal, (value) => `${value}%`);
  const edgeOpacity = useTransform(
    progress,
    [0, 0.08, 0.92, 1],
    [0, 1, 1, 0],
  );

  return (
    <div className="relative bg-background px-4 py-6 sm:px-10 sm:py-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
      <div ref={ref} className="relative mx-auto aspect-[600/334] w-full max-w-2xl">
        <img
          src="/assets/untangle-before.webp"
          alt="Interface panels joined by wires, turning from grey to one orange accent as you scroll."
          width="600"
          height="334"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-contain"
        />
        <motion.img
          src="/assets/untangle-after.webp"
          alt=""
          aria-hidden="true"
          width="600"
          height="334"
          loading="lazy"
          decoding="async"
          style={{ clipPath }}
          className="absolute inset-0 h-full w-full object-contain"
        />
        <motion.span
          aria-hidden="true"
          style={{ left: edge, opacity: edgeOpacity }}
          className="absolute inset-y-[6%] w-px bg-primary shadow-[0_0_14px_2px] shadow-primary/60"
        />
      </div>
    </div>
  );
}

function Row({ row }) {
  const ref = useRef(null);
  const { progress } = useScrub(ref, ROW_OFFSET);

  const problemOpacity = useTransform(progress, [0, 1], [1, 0.55]);
  const fixOpacity = useTransform(progress, [0, 1], [0.35, 1]);
  const markScale = useTransform(progress, [0.5, 1], [0.6, 1]);
  const markOpacity = useTransform(progress, [0.5, 1], [0, 1]);

  return (
    <li ref={ref} className="group grid border-t border-border transition-colors duration-200 hover:bg-accent/40 sm:grid-cols-2">
      <motion.div
        style={{ opacity: problemOpacity }}
        className="flex items-start gap-3 px-6 pb-2 pt-5 sm:py-5"
      >
        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground">
          <X size={12} aria-hidden="true" />
        </span>
        <span>
          <span className="sr-only">Without Neuctra UI: </span>
          <span className="text-sm text-muted-foreground sm:text-base">{row.problem}</span>
        </span>
      </motion.div>

      <div className="relative flex items-start gap-3 px-6 pb-5 pt-1 sm:border-l sm:border-border sm:py-5">
        <span
          aria-hidden="true"
          className="absolute left-0 top-[2.1rem] hidden h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors duration-200 group-hover:border-primary group-hover:text-primary sm:flex"
        >
          <ArrowRight size={13} />
        </span>
        <span className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-border">
          <motion.span
            style={{ scale: markScale, opacity: markOpacity }}
            className="absolute inset-[-1px] flex items-center justify-center rounded-full bg-primary text-primary-foreground"
          >
            <Check size={12} aria-hidden="true" />
          </motion.span>
        </span>
        <motion.span style={{ opacity: fixOpacity }} className="min-w-0">
          <span className="sr-only">With Neuctra UI: </span>
          <span className="block font-semibold text-foreground sm:text-lg">{row.fix}</span>
          <span
            className={`mt-1 block text-sm leading-6 ${
              row.code ? "font-mono text-primary" : "text-secondary"
            }`}
          >
            {row.detail}
          </span>
        </motion.span>
      </div>
    </li>
  );
}
