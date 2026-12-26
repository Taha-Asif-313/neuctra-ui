"use client";

import { Button } from "@neuctra/ui";
import { ArrowRight } from "lucide-react";
import TerminalReplay from "@/components/patterns/TerminalReplay";

const LINES = [
  { type: "cmd", text: "npx shipkit deploy" },
  { type: "out", text: "Building 14 routes" },
  { type: "out", text: "Uploading 2.1 MB to 6 regions" },
  { type: "ok", text: "Live at https://orbit.example.com" },
];

export default function TerminalHero() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 lg:grid-cols-[1fr_1.1fr] lg:py-28">
      <div>
        <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight text-foreground sm:text-6xl">One command from laptop to live.</h1>
        <p className="mt-6 max-w-md text-lg leading-8 text-secondary">Shipkit builds, uploads and switches traffic. If a health check fails, it switches back.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" iconAfter={<ArrowRight size={16} />}>Deploy a project</Button>
          <Button size="lg" variant="outline">Read the docs</Button>
        </div>
      </div>
      <TerminalReplay title="~/orbit" lines={LINES} />
    </section>
  );
}
