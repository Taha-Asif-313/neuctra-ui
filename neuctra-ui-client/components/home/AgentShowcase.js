"use client";

import { useSyncExternalStore } from "react";
import { ContainerScroll } from "@/components/ui/container-scroll-animation";
import SectionHeading from "@/components/landing/SectionHeading";
import FadeRule from "@/components/home/FadeRule";
import { useLiteEffects } from "@/lib/use-lite-effects";
import LazyImage from "@/components/home/LazyImage";

// Ask, plan, build: the design agent's run as one picture inside the scroll frame.
function AgentScene() {
  return (
    <div className="grid h-full place-items-center p-2 sm:p-4">
      <LazyImage
        src="/assets/scene-agent-flow.webp"
        alt="Three answered questions flow into a wireframe plan of the page, which becomes the finished, validated landing page."
        width={1280}
        height={800}
        className="w-full max-w-5xl"
      />
    </div>
  );
}

// The scroll tilt needs room; phones get the flat panel.
const WIDE = "(min-width: 768px)";
const subscribeWide = (onChange) => {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

export default function AgentShowcase() {
  const lite = useLiteEffects();
  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => true);
  const still = lite || !wide;
  const heading = (
    <SectionHeading
      id="home-agent-heading"
      eyebrow="Design agent"
      title="Your AI asks first, then designs"
      text="Connect the Neuctra UI MCP to Claude Code, Cursor, VS Code or Codex. It sets up the project, asks what you want, plans each section and checks the code it wrote."
    />
  );

  return (
    <section aria-labelledby="home-agent-heading" className="relative bg-background">
      <FadeRule className="top-0" />
      <FadeRule className="bottom-0" />
      {still ? (
        <div className="mx-auto max-w-6xl px-4 md:px-8 xl:px-0 py-20 sm:py-28">
          {heading}
          <div className="mt-12 rounded-3xl border-4 border-border bg-card p-2 md:p-4">
            <div className="rounded-2xl bg-background">
              <AgentScene />
            </div>
          </div>
        </div>
      ) : (
        <div className="-mt-24 -mb-8 overflow-hidden">
          <ContainerScroll titleComponent={<div className="mb-16 px-4">{heading}</div>}>
            <AgentScene />
          </ContainerScroll>
        </div>
      )}
    </section>
  );
}
