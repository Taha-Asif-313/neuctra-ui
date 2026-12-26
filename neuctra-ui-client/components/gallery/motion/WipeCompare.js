"use client";

import BeforeAfterWipe from "@/components/patterns/BeforeAfterWipe";
import { Heading } from "./parts";

const NOTES = ["Sam: login broken??", "ask Priya re invoice", "BUG safari again", "call back Dana, urgent", "refund 8812 (or 8821?)"];
const TICKETS = [
  ["Login fails on Safari", "Sam", "Today"],
  ["Refund order 8812", "Priya", "Today"],
  ["Invoice needs a VAT number", "Priya", "Tomorrow"],
  ["Call Dana about renewal", "Lee", "Friday"],
];

export default function WipeCompare() {
  return (
    <BeforeAfterWipe
      heading={<Heading title="Same Monday, two inboxes" intro="Drag the divider, or use the arrow keys." />}
      beforeLabel="Sticky notes"
      afterLabel="With Queue"
      summary="Five loose notes become four tickets with an owner and a due date."
      before={
        <div className="grid h-full min-h-96 grid-cols-2 content-center gap-4 bg-muted p-6 sm:grid-cols-3 sm:p-10">
          {NOTES.map((note, index) => (
            <p key={note} className={`border border-border bg-warning/15 p-4 text-sm text-foreground ${index % 2 ? "rotate-2" : "-rotate-3"}`}>{note}</p>
          ))}
        </div>
      }
      after={
        <ul className="flex h-full min-h-96 flex-col justify-center gap-3 bg-card p-6 sm:p-10">
          {TICKETS.map(([title, owner, due]) => (
            <li key={title} className="grid grid-cols-[1fr_auto] gap-4 rounded-lg border border-border p-4 text-sm sm:grid-cols-[1fr_6rem_6rem]">
              <span className="font-medium text-foreground">{title}</span>
              <span className="hidden text-secondary sm:block">{owner}</span>
              <span className="text-primary">{due}</span>
            </li>
          ))}
        </ul>
      }
    />
  );
}
