"use client";

import { Badge, Switch } from "@neuctra/ui";
import { useState } from "react";
import StackingCards from "@/components/patterns/StackingCards";
import { Heading, NamedProgress } from "./parts";

const Panel = ({ children }) => <div className="flex h-full min-h-56 flex-col justify-center gap-4 rounded-xl bg-muted p-6">{children}</div>;

function Rules() {
  const [on, setOn] = useState(true);
  return (
    <Panel>
      <Switch label="Round up every purchase" checked={on} onCheckedChange={setOn} />
      <p className="text-sm text-secondary">{on ? "Coffee $3.40 puts $0.60 aside." : "Round-ups are off."}</p>
    </Panel>
  );
}

const CARDS = [
  { id: "rule", eyebrow: "Set it", title: "Pick one saving rule", desc: "Round up purchases, or move a fixed amount on payday.", Visual: Rules },
  { id: "pots", eyebrow: "Watch it", title: "Pots fill on their own", desc: "Each pot has a target and a date.", Visual: () => <Panel><NamedProgress label="Lisbon trip" value={64} /><NamedProgress label="New laptop" value={28} /></Panel> },
  { id: "spend", eyebrow: "Use it", title: "Spend without guilt", desc: "When a pot is full, it becomes a card you can pay with.", Visual: () => <Panel><Badge text="Ready to spend" className="self-start" /><p className="text-3xl font-semibold text-foreground">$1,200.00</p></Panel> },
];

export default function DeckCards() {
  return <StackingCards heading={<Heading title="Three cards. That is the whole app." />} cards={CARDS} />;
}
