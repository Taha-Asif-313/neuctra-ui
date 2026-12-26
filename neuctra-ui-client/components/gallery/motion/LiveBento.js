"use client";

import { ActivityHeatmap, Progress, Sparkline } from "@neuctra/ui";
import BentoGrid from "@/components/patterns/BentoGrid";
import { Heading } from "./parts";

// Fixed dates and a formula keep the server and client markup identical.
const DAYS = Array.from({ length: 84 }, (_, i) => ({
  date: new Date(Date.UTC(2026, 8, 1 + i)).toISOString().slice(0, 10),
  count: (i * 7) % 11 > 6 ? 0 : (i * 5) % 9,
}));
const center = "flex h-full items-center justify-center p-6";

const TILES = [
  {
    id: "streak", size: "hero", from: "left", title: "Every session, on one map", desc: "Twelve weeks of training at a glance.",
    Scene: () => <div className={center}><ActivityHeatmap data={DAYS} weeks={12} endDate="2026-11-23" showLegend={false} /></div>,
  },
  {
    id: "goal", size: "small", from: "below", title: "One goal", desc: "42 km by Sunday.",
    Scene: () => <div className={center}><Progress variant="circular" size="lg" value={76} showValue label="Weekly goal" /></div>,
  },
  {
    id: "rest", size: "small", from: "below", title: "Rest counts", desc: "Recovery days are planned in.",
    Scene: () => (
      <div className={`${center} gap-2`}>
        {["M", "T", "W", "T", "F", "S", "S"].map((day, i) => (
          <span key={i} className={`grid size-8 place-items-center rounded-full border text-xs ${i === 2 || i === 6 ? "border-primary bg-primary/10 text-primary" : "border-border text-secondary"}`}>{day}</span>
        ))}
      </div>
    ),
  },
  {
    id: "pace", size: "wide", from: "left", title: "Pace that explains itself", desc: "See the trend, not the noise.",
    Scene: () => <div className="p-6"><Sparkline responsive fill height={110} data={[8, 7, 7.4, 6.8, 6.9, 6.2, 6.4, 5.8]} ariaLabel="Pace improving" /></div>,
  },
  {
    id: "swap", size: "small", from: "below", title: "Rain? Swapped.", desc: "Outdoor runs trade places with gym days.",
    Scene: () => <div className={`${center} gap-3 text-sm font-medium text-foreground`}><span className="rounded-lg border border-border px-3 py-2 transition-transform duration-500 group-hover:translate-x-3">Run</span><span className="rounded-lg border border-primary px-3 py-2 text-primary transition-transform duration-500 group-hover:-translate-x-3">Gym</span></div>,
  },
];

export default function LiveBento() {
  return <BentoGrid heading={<Heading title="Training, laid out like a week" />} tiles={TILES} />;
}
