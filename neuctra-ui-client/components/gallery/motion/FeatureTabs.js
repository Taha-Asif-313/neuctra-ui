"use client";

import { Avatar, Badge, Timeline } from "@neuctra/ui";
import MorphingTabs from "@/components/patterns/MorphingTabs";
import { Heading } from "./parts";

const box = "min-h-64 p-6";
const FEATURES = [
  {
    id: "brief", label: "Brief", title: "Start with one page", desc: "Goal, audience and deadline, before anyone opens a design tool.",
    Demo: () => <dl className={`${box} space-y-4 text-sm`}>{[["Goal", "Fill the spring workshop"], ["Audience", "Past students"], ["Deadline", "14 March"]].map(([k, v]) => <div key={k} className="flex justify-between border-b border-border pb-3"><dt className="text-secondary">{k}</dt><dd className="font-medium text-foreground">{v}</dd></div>)}</dl>,
  },
  {
    id: "review", label: "Review", title: "Comments land on the work", desc: "Each note has an owner, so nothing is decided in a side chat.",
    Demo: () => <div className={`${box} space-y-4`}>{[["IR", "Can the date sit above the fold?"], ["TM", "Done, see version 3."]].map(([who, text]) => <div key={who} className="flex gap-3"><Avatar fallback={who} size="sm" alt="" /><p className="rounded-lg bg-muted p-3 text-sm text-foreground">{text}</p></div>)}</div>,
  },
  {
    id: "launch", label: "Launch", title: "Everyone sees the same status", desc: "The timeline updates as each channel goes out.",
    Demo: () => <div className={box}><Timeline items={[{ title: "Email sent", status: "done" }, { title: "Site updated", status: "done" }, { title: "Posters printing", status: "active" }]} /><Badge text="2 of 3 live" variant="soft" /></div>,
  },
];

export default function FeatureTabs() {
  return <MorphingTabs heading={<Heading title="A campaign in three tabs" />} features={FEATURES} />;
}
