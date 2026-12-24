"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Bot, Boxes, ClipboardCheck, ListChecks, MessageSquare, Palette, PencilRuler } from "lucide-react";
import { Badge, Button, Card, Input, Switch } from "@neuctra/ui";
import SectionHeading from "@/components/landing/SectionHeading";
import Reveal from "@/components/landing/Reveal";
import { BRAND_COLORS, themeScope } from "@/components/landing/themeScope";

// The three parts of Neuctra UI, explained with the real thing: the swatches in part 2
// restyle the components in part 1 and the agent card in part 3.
const SWATCHES = BRAND_COLORS.slice(0, 4);

const AGENT_STEPS = [
  { icon: MessageSquare, label: "Asks what you want" },
  { icon: PencilRuler, label: "Plans each section" },
  { icon: ListChecks, label: "Builds with these components" },
  { icon: ClipboardCheck, label: "Checks the code" },
];

export default function WhatIsNeuctra({ componentCount }) {
  const [brand, setBrand] = useState(SWATCHES[0]);
  const [alerts, setAlerts] = useState(true);

  return (
    <section
      aria-labelledby="what-is-heading"
      className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8"
    >
      <SectionHeading
        id="what-is-heading"
        eyebrow="What is Neuctra UI?"
        title="Three parts that work together"
        text={`A free React component library. You get ${componentCount} ready-made components, one theme that styles all of them, and an AI helper that builds pages with them.`}
      />

      <div className="mt-14" style={themeScope({ primary: brand.value, ring: brand.value })}>
        <FlowLine />

        <ol className="relative grid gap-5 lg:grid-cols-3">
          <Part
            number="1"
            icon={Boxes}
            title="Ready-made components"
            text="Buttons, forms, tables, dialogs and more, written in React and styled with Tailwind CSS. Import one and it works."
            href="/docs/button"
            linkLabel="Browse components"
            delay={0}
          >
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm">Save changes</Button>
              <Button size="sm" variant="outline">Cancel</Button>
              <Badge text="New" variant="outline" size="sm" />
            </div>
            <Input label="Email" type="email" size="sm" placeholder="you@company.com" />
            <Switch mode="single" label="Email alerts" checked={alerts} onCheckedChange={setAlerts} />
          </Part>

          <Part
            number="2"
            icon={Palette}
            title="One theme for everything"
            text="Colours, corners and dark mode live in one set of theme tokens. Change the brand colour once and every component follows."
            href="/docs/full-setup"
            linkLabel="See the theme"
            delay={0.1}
          >
            <p className="text-sm text-secondary">Try it: pick a colour.</p>
            <div role="group" aria-label="Choose a brand colour" className="flex items-center gap-2">
              {SWATCHES.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  onClick={() => setBrand(color)}
                  aria-pressed={brand.value === color.value}
                  aria-label={color.label}
                  title={color.label}
                  style={{ backgroundColor: color.value }}
                  className={`h-11 w-11 rounded-full border-4 transition-transform duration-200 hover:-translate-y-0.5 ${
                    brand.value === color.value ? "border-foreground" : "border-background"
                  }`}
                />
              ))}
            </div>
            <code className="w-fit rounded-md border border-border bg-background px-2.5 py-1.5 font-mono text-xs text-secondary">
              --primary: <span className="text-primary">{brand.value}</span>
            </code>
          </Part>

          <Part
            number="3"
            icon={Bot}
            title="An AI that designs with them"
            text="Connect the Neuctra UI MCP to Claude Code, Cursor or VS Code. Your AI then builds pages from these exact components."
            href="/docs/mcp"
            linkLabel="How the AI works"
            delay={0.2}
          >
            <p className="w-fit max-w-full rounded-2xl rounded-bl-sm bg-primary px-3.5 py-2 text-sm text-primary-foreground">
              Design a landing page for my bakery
            </p>
            <ul className="space-y-2">
              {AGENT_STEPS.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2.5 text-sm text-foreground">
                  <Icon size={16} aria-hidden="true" className="shrink-0 text-primary" />
                  {label}
                </li>
              ))}
            </ul>
          </Part>
        </ol>
      </div>

      <p className="mx-auto mt-10 max-w-2xl text-center text-base leading-7 text-secondary">
        Use the components on their own, or let your AI use them for you. Either way every screen
        shares one look, in light and dark mode.
      </p>
    </section>
  );
}

function Part({ number, icon: Icon, title, text, href, linkLabel, delay, children }) {
  return (
    <li className="min-w-0">
      <Reveal delay={delay} className="h-full">
        <Card padding="none" className="flex h-full flex-col">
          <div className="flex items-start gap-3 p-5 pb-0">
            <span className="flex size-10 shrink-0 lg:hidden items-center justify-center rounded-full border border-primary/40 bg-background font-semibold text-primary tabular-nums">
              {number}
            </span>
            <div className="min-w-0">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-foreground">
                <Icon size={18} aria-hidden="true" className="text-primary" />
                {title}
              </h3>
              <p className="mt-1.5 text-sm leading-6 text-secondary">{text}</p>
            </div>
          </div>
          <div className="m-5 flex flex-1 flex-col justify-center gap-4 rounded-xl border border-border bg-background p-4">
            {children}
          </div>
          <Link
            href={href}
            className="mt-auto inline-flex min-h-11 items-center gap-1.5 border-t border-border px-5 text-sm font-medium text-primary"
          >
            {linkLabel} <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </Card>
      </Reveal>
    </li>
  );
}

/** Desktop: the three numbered steps on one line, drawn once as the section scrolls in. */
function FlowLine() {
  return (
    <div aria-hidden="true" className="relative mb-6 hidden grid-cols-3 lg:grid">
      <svg
        viewBox="0 0 1200 4"
        preserveAspectRatio="none"
        fill="none"
        className="absolute inset-x-[16.66%] top-1/2 h-1 w-[66.66%] -translate-y-1/2"
      >
        <path d="M0 2 H1200" stroke="var(--border)" strokeWidth="2" />
        <motion.path
          d="M0 2 H1200"
          stroke="var(--primary)"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 1 }}
          transition={{ duration: 1.4, ease: "easeInOut" }}
        />
      </svg>
      {["1", "2", "3"].map((number) => (
        <span
          key={number}
          className="relative mx-auto flex size-11 items-center justify-center rounded-full border border-primary/50 bg-background font-semibold text-primary tabular-nums"
        >
          {number}
        </span>
      ))}
    </div>
  );
}
