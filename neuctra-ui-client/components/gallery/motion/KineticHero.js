"use client";

import { Badge, Button, Progress } from "@neuctra/ui";
import KineticHeadline from "@/components/patterns/KineticHeadline";

const PHRASES = [
  { word: "packed", caption: "Warehouse confirms every item" },
  { word: "shipped", caption: "The carrier has the parcel" },
  { word: "delivered", caption: "Signed for at the door" },
];
const ORDERS = [
  { status: "Packing", value: 30, note: "3 of 3 items scanned" },
  { status: "In transit", value: 70, note: "Left the Leeds depot at 09:12" },
  { status: "Delivered", value: 100, note: "Left with M. Okafor at 14:05" },
];

export default function KineticHero() {
  return (
    <KineticHeadline
      before="Know when it is"
      after="before they ask."
      phrases={PHRASES}
      lead="Parcelwise turns carrier updates into one clear status your customers can read."
      actions={<Button size="lg">Track an order</Button>}
      renderVisual={(stage) => (
        <div className="w-full p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <p className="font-semibold text-foreground">Order 10482</p>
            <Badge text={ORDERS[stage].status} variant={stage === 2 ? "solid" : "soft"} />
          </div>
          <Progress value={ORDERS[stage].value} label="Delivery progress" className="mt-8" />
          <p className="mt-4 text-sm text-secondary">{ORDERS[stage].note}</p>
        </div>
      )}
    />
  );
}
