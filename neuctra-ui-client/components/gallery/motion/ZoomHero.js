"use client";

import { Button, Sparkline, Stat } from "@neuctra/ui";
import ZoomThroughHero from "@/components/patterns/ZoomThroughHero";

export default function ZoomHero() {
  return (
    <ZoomThroughHero
      title="Fly straight into the numbers"
      lead="Scroll, and the report opens around you."
      actions={<Button size="lg">Open a sample report</Button>}
      caption="Sample data"
    >
      <div className="h-full bg-card p-5 sm:p-8">
        <p className="text-sm font-medium text-secondary">Subscriptions, last 12 weeks</p>
        <p className="mt-2 text-4xl font-semibold tracking-tight text-foreground">2,418</p>
        <div className="mt-6">
          <Sparkline data={[14, 18, 17, 22, 27, 25, 31, 36, 34, 41, 47, 52]} responsive fill height={150} ariaLabel="Subscriptions rising over 12 weeks" />
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Stat label="New" value="312" trend="up" trendValue="9%" />
          <Stat label="Upgraded" value="84" trend="up" trendValue="4%" />
          <Stat label="Cancelled" value="27" trend="down" trendValue="6%" />
        </div>
      </div>
    </ZoomThroughHero>
  );
}
