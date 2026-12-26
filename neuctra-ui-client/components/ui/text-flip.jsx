"use client";

import { AnimatePresence, motion } from "framer-motion";

/** Aceternity Layout Text Flip / React Bits Rotating Text, without their blur and shadow: new text rolls in from below. */
export function TextFlip({ text, className = "" }) {
  return (
    // The padding keeps descenders inside the clip; the margin gives the space back.
    <span className={`relative -mb-[0.2em] inline-flex overflow-hidden pb-[0.2em] align-bottom ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={text} className="inline-block whitespace-nowrap" initial={{ y: "110%" }} animate={{ y: 0 }} exit={{ y: "-110%" }} transition={{ type: "spring", stiffness: 260, damping: 28 }}>
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
