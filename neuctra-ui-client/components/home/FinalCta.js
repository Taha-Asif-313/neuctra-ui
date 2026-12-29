"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";
import CopyCommand from "@/components/landing/CopyCommand";
import WavesBackdrop from "@/components/home/WavesBackdrop";

export default function FinalCta() {
  return (
    <section aria-labelledby="home-cta-heading" className="px-4 pb-20 sm:pb-28 md:px-8 xl:px-0">
      <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-3xl border border-border bg-background px-6 py-16 text-center sm:px-12 sm:py-20">
        <WavesBackdrop waveMask="[mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />

        <h2 id="home-cta-heading" className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
          Start with one command
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-secondary sm:text-lg">
          Install the components, then connect the MCP so your assistant designs with them.
        </p>

        <div className="mx-auto mt-8 flex max-w-2xl flex-col items-center justify-center gap-3 sm:flex-row">
          <HoverBorderGradient
            as={Link}
            href="/docs/full-setup"
            containerClassName="rounded-full"
            className="flex min-h-11 items-center gap-2 whitespace-nowrap px-6 text-sm font-semibold"
          >
            Read the setup guide <ArrowRight size={16} aria-hidden="true" />
          </HoverBorderGradient>
          <CopyCommand command="npx @neuctra/ui-cli@latest init" className="w-full sm:w-auto" />
        </div>

        <p className="mt-6 font-mono text-xs text-muted-foreground">
          MCP: <Link href="/docs/mcp-http" className="text-primary underline-offset-4 hover:underline">connect your AI tool with a free API key</Link>
        </p>
      </div>
    </section>
  );
}
