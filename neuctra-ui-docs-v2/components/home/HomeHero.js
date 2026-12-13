"use client";

import { useRef } from "react";
import LazyImage from "@/components/home/LazyImage";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Bot, Boxes, LayoutTemplate, Layers } from "lucide-react";
import { Badge } from "@neuctra/ui";
import ShinyText from "@/components/ShinyText";
import ElectricBorder from "@/components/ElectricBorder";
import CopyCommand from "@/components/landing/CopyCommand";
import WavesBackdrop from "@/components/home/WavesBackdrop";
import { useEngaged, useLiteEffects } from "@/lib/use-lite-effects";
import { useThemeColor } from "@/lib/use-theme-color";

export default function HomeHero({ facts }) {
  const still = useLiteEffects();
  const engaged = useEngaged();
  // Canvas effects need real colours; these fallbacks only show before the theme is read.
  const primary = useThemeColor("--primary", "#00c214");
  const foreground = useThemeColor("--foreground", "#fafafa");

  const stats = [
    { icon: Boxes, value: facts.components, label: "components" },
    { icon: LayoutTemplate, value: facts.layouts, label: "page layouts" },
    { icon: Bot, value: facts.tools, label: "MCP tools" },
    { icon: Layers, value: facts.frameworks, label: "frameworks" },
  ];

  return (
    <section
      aria-labelledby="home-hero-heading"
      className="relative isolate overflow-hidden bg-background"
    >
      <WavesBackdrop waveMask="[mask-image:linear-gradient(to_bottom,transparent,black_35%,black_70%,transparent)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-background" />

      <div className="mx-auto max-w-5xl px-4 pb-24 pt-28 text-center sm:px-6 sm:pt-36 lg:px-8">
        <Badge
          text="Free & MIT · React + Tailwind CSS v4"
          variant="outline"
          size="md"
          className="border-border bg-background/60 text-secondary backdrop-blur"
        />

        <h1
          id="home-hero-heading"
          className="mx-auto mt-6 max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-6xl"
        >
          React UI{" "}
          <ShinyText
            text="your AI designs"
            // The gradient only paints inside the box; padding makes room for the "g" descender.
            className="-mb-[0.2em] pb-[0.2em]"
            color={primary}
            shineColor={foreground}
            speed={3}
            trigger={still ? "hover" : "loop"}
          />
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-secondary sm:text-lg">
          A free React component library: {facts.components} ready-made components,
          one theme for all of them, and an AI helper that designs pages with them.
        </p>

        <div className="mx-auto mt-8 flex max-w-xl flex-col items-center justify-center gap-3 sm:flex-row">
          <ElectricBorder
            color={primary}
            borderRadius={10}
            thickness={1.5}
            speed={0.8}
            chaos={0.4}
            active={!still && engaged}
            className="shrink-0"
          >
            <Link
              href="/docs/full-setup"
              // In view at load: prefetching would pull the whole docs bundle into page load.
              prefetch={false}
              className="flex min-h-11 items-center justify-center gap-2 rounded-[10px] bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-colors duration-200 hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              Get started <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </ElectricBorder>
          <CopyCommand command="npx @neuctra/ui-cli@latest init" className="w-full sm:max-w-sm" />
        </div>

        <dl className="mx-auto mt-10 flex max-w-2xl flex-wrap items-center justify-center gap-x-8 gap-y-3">
          {stats.map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex items-center gap-2">
              <Icon size={16} aria-hidden="true" className="text-primary" />
              {/* dt comes first for screen readers; order puts the number first on screen. */}
              <dt className="order-2 text-sm text-muted-foreground">{label}</dt>
              <dd className="order-1 font-semibold tabular-nums text-foreground">{value}</dd>
            </div>
          ))}
        </dl>

        <HeroImage still={still} />
      </div>
    </section>
  );
}

/** The product picture floats gently and tilts toward the pointer. */
function HeroImage({ still }) {
  const ref = useRef(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-6, 6]), { stiffness: 120, damping: 18 });
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [5, -5]), { stiffness: 120, damping: 18 });

  const onMove = (event) => {
    if (still || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width - 0.5);
    py.set((event.clientY - rect.top) / rect.height - 0.5);
  };
  const reset = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      className="relative mx-auto mt-14 max-w-4xl [perspective:1200px]"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-[20%] top-[25%] -z-10 h-1/2 rounded-full bg-primary/15 blur-3xl"
      />
      <motion.div
        style={still ? undefined : { rotateX, rotateY }}
        animate={still ? undefined : { y: [0, -10, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        <LazyImage
          src="/assets/product-dashboard-3d-1600.webp"
          srcSet="/assets/product-dashboard-3d-800.webp 800w, /assets/product-dashboard-3d-1600.webp 1600w"
          sizes="(min-width: 896px) 896px, 100vw"
          alt="A Neuctra UI dashboard surrounded by its components: switches, tables, charts, a calendar, notifications and settings panels."
          width={1672}
          height={941}
          priority
        />
      </motion.div>
    </div>
  );
}
