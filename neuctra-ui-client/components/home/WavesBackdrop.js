"use client";

import { useRef } from "react";
import { useInView } from "framer-motion";
import Waves from "@/components/Waves";
import { useEngaged, useLiteEffects } from "@/lib/use-lite-effects";
import { useIsDark, useThemeColor } from "@/lib/use-theme-color";

/**
 * Aurora shades plus pointer-reactive waves, tinted from the theme.
 * Fills its nearest `relative` parent. The waves canvas pauses while
 * off-screen, so several backdrops on one page never animate at once.
 * Low-end devices, reduced motion and the first paint get a static glow instead.
 */
export default function WavesBackdrop({ className = "", waveMask, aurora = true }) {
  const ref = useRef(null);
  const inView = useInView(ref);
  // Static glow until the first interaction, so WebGL never slows page load.
  // Two lines on purpose: `||` between hook calls would skip the second one.
  const still = useLiteEffects();
  const engaged = useEngaged();
  const lite = still || !engaged;
  const isDark = useIsDark();
  // Waves draws on a canvas, so it needs a real colour, not a CSS variable.
  const primary = useThemeColor("--primary", "#f25c0a");

  return (
    <div ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 ${className}`}>
      {/* Aurora shades: .aurora-layer in the stylesheet, moved by transform only. */}
      {aurora && (
        <div className="absolute inset-0 overflow-hidden">
          <div className="aurora-layer [mask-image:radial-gradient(ellipse_at_50%_0%,black_10%,transparent_70%)]" />
        </div>
      )}
      {lite ? (
        <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,color-mix(in_oklab,var(--primary)_14%,transparent),transparent)]" />
      ) : (
        <Waves
          lineColor={primary}
          lightMode={!isDark}
          paused={!inView}
          opacity={isDark ? 0.22 : 0.3}
          spacing={14}
          amplitude={28}
          speed={0.5}
          clickRipple={false}
          dpr={1}
          className={waveMask}
        />
      )}
    </div>
  );
}
