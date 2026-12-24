"use client";

import { Compare } from "@/components/ui/compare";
import FadeContent from "@/components/FadeContent";
import SectionHeading from "@/components/landing/SectionHeading";
import { useLiteEffects } from "@/lib/use-lite-effects";

const POINTS = [
  ["Before", "Each screen invents its own buttons, spacing and colours. Dark mode is a second project."],
  ["After", "One set of components reads one set of theme tokens. Change a token, every screen follows."],
];

export default function UntangleCompare() {
  const still = useLiteEffects();

  return (
    <section
      aria-labelledby="home-untangle-heading"
      className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8"
    >
      <FadeContent data-fade blur duration={0.7}>
        <SectionHeading
          id="home-untangle-heading"
          eyebrow="Why a design system"
          title="From tangled screens to one system"
          text="Drag the handle, or focus it and use the arrow keys, to compare."
        />
      </FadeContent>

      <div className="mt-12 grid items-center gap-8 lg:grid-cols-[1fr_18rem]">
        <div className="rounded-2xl border border-border bg-card p-2 sm:p-3">
          <Compare
            firstImage="/assets/untangle-before.webp"
            secondImage="/assets/untangle-after.webp"
            firstImageAlt="Tangled, inconsistent interface pieces in grey."
            secondImageAlt="The same interface pieces organised into one consistent system, highlighted in green."
            label="Compare an interface before and after Neuctra UI"
            slideMode="drag"
            autoplay={!still}
            initialSliderPercentage={50}
            className="aspect-[1670/941] h-auto w-full rounded-xl bg-muted motion-safe:animate-pulse"
            firstImageClassName="object-cover"
            secondImageClassname="object-cover"
          />
        </div>

        <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
          {POINTS.map(([term, text]) => (
            <div key={term} className="border-l-2 border-border pl-4 first:border-muted-foreground last:border-primary">
              <dt className="text-sm font-semibold text-foreground">{term}</dt>
              <dd className="mt-2 text-sm leading-6 text-secondary">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
