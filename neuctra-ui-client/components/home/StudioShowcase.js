"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SectionHeading from "@/components/landing/SectionHeading";
import LazyImage from "@/components/home/LazyImage";
import MorphingTabs from "@/components/patterns/MorphingTabs";

// Decorative here: the tab's title and text say what the picture shows.
const picture = (name) =>
  function StudioPicture() {
    return (
      <div className="grid h-full place-items-center p-4 sm:p-8">
        <LazyImage src={`/assets/${name}.webp`} alt="" width={1586} height={992} className="w-full" />
      </div>
    );
  };

const FEATURES = [
  {
    id: "website",
    label: "Website",
    title: "A business website",
    desc: "Say what the business offers and how customers reach it. Studio plans the sections, the words and the look, then builds the page.",
    Demo: picture("studio-website"),
  },
  {
    id: "app",
    label: "Mobile app",
    title: "App screens you can tap through",
    desc: "Describe the idea. Studio maps the main steps and builds the screens, so you can try the app before anyone codes it.",
    Demo: picture("studio-app"),
  },
  {
    id: "system",
    label: "System design",
    title: "A diagram of how it all works",
    desc: "Tell it how many users you expect. Studio draws only the parts you need at that size and explains the trade-offs.",
    Demo: picture("studio-system"),
  },
];

export default function StudioShowcase() {
  return (
    <MorphingTabs
      solid
      features={FEATURES}
      heading={
        <>
          <SectionHeading
            id="home-studio-heading"
            eyebrow="Neuctra UI Studio"
            title="Describe it. Studio builds it."
            text="Answer a few questions, check the plan, then build a website, a mobile app or a system design."
          />
          <p className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-secondary">
            <Link href="/studio" prefetch={false} className="inline-flex min-h-11 items-center gap-2 font-medium text-primary underline-offset-4 hover:underline">
              Open Studio <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link href="/pricing" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
              Included with Pro and Team
            </Link>
          </p>
        </>
      }
    />
  );
}
