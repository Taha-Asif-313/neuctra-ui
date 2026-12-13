"use client";

import Link from "next/link";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import FadeContent from "@/components/FadeContent";
import SectionHeading from "@/components/landing/SectionHeading";
import { useLiteEffects } from "@/lib/use-lite-effects";
import LazyImage from "@/components/home/LazyImage";

export default function Capabilities({ componentCount }) {
  const still = useLiteEffects();

  const items = [
    {
      icon: "/assets/icon-components.webp",
      title: `${componentCount} components, documented`,
      text: "Forms, cards, tables, dialogs, tours and app shells, each with live examples and a props table.",
      href: "/docs/button",
      span: "md:col-span-2",
    },
    {
      icon: "/assets/icon-theme.webp",
      title: "One theme, every screen",
      text: "Semantic tokens drive colour, radius and dark mode. Change one value and the whole product follows.",
      href: "/docs/full-setup",
    },
    {
      icon: "/assets/icon-cli.webp",
      title: "Set up in one command",
      text: "The CLI detects Next.js, Vite, React Router or Remix and writes the Tailwind v4 config for you.",
      href: "/docs/cli",
    },
    {
      icon: "/assets/icon-agent.webp",
      title: "An MCP design agent",
      text: "Seven tools that set up, ask, plan, build and validate pages with real component APIs instead of guessed props.",
      href: "/docs/mcp",
      span: "md:col-span-2",
    },
    {
      icon: "/assets/icon-effects.webp",
      title: "Effects without a second theme",
      text: "Aceternity UI and React Bits add motion and backgrounds. Neuctra keeps your colours and components.",
      href: "/docs/effects",
      span: "md:col-span-2",
    },
    {
      icon: "/assets/icon-page.webp",
      title: "Accessible by default",
      text: "Keyboard support, visible focus and reduced-motion handling are built into the components.",
      href: "/docs/skip-link",
    },
  ];

  return (
    <section
      aria-labelledby="home-capabilities-heading"
      className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8"
    >
      <SectionHeading
        id="home-capabilities-heading"
        eyebrow="What you get"
        title="Everything a product team reaches for"
      />

      <FadeContent data-fade blur duration={0.8} stagger={0.08} className="mt-12 grid gap-4 md:grid-cols-3">
        {items.map(({ icon, title, text, href, span }) => (
          <Link
            key={title}
            href={href}
            className={`group relative block rounded-2xl border border-border p-1.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary ${span ?? ""}`}
          >
            <GlowingEffect disabled={still} glow proximity={64} spread={40} inactiveZone={0.01} borderWidth={2} />
            <div className="relative flex h-full flex-col rounded-xl bg-card p-6">
              <LazyImage src={icon} alt="" width={1024} height={1024} className="size-16 transition-transform duration-300 group-hover:-translate-y-1 motion-reduce:transition-none" />
              <h3 className="mt-6 text-lg font-semibold text-foreground group-hover:text-primary">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-secondary">{text}</p>
            </div>
          </Link>
        ))}
      </FadeContent>
    </section>
  );
}
