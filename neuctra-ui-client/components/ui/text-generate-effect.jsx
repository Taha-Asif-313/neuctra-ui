"use client";
import { useEffect } from "react";
import { motion, stagger, useAnimate } from "motion/react";
import { cn } from "@/lib/utils";

// Aceternity UI Text Generate Effect, themed for Neuctra: inherits the text colour and size
// of its parent (no hard-coded black/white), and reduced motion shows the words at once
// through the MotionConfig the page sets.
export const TextGenerateEffect = ({ words, className, filter = true, duration = 0.4, delay = 0.04 }) => {
  const [scope, animate] = useAnimate();
  const wordsArray = words.split(" ");
  useEffect(() => {
    animate("span", { opacity: 1, filter: filter ? "blur(0px)" : "none" }, { duration, delay: stagger(delay) });
  }, [animate, words, filter, duration, delay]);

  return (
    <motion.span ref={scope} className={cn("block", className)}>
      {wordsArray.map((word, idx) => (
        <motion.span key={word + idx} className="opacity-0" style={{ filter: filter ? "blur(8px)" : "none" }}>
          {word}{" "}
        </motion.span>
      ))}
    </motion.span>
  );
};
