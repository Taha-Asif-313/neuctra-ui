"use client";

import { Calendar, CreditCard, MessageSquare, Users } from "lucide-react";
import HubDiagram from "@/components/patterns/HubDiagram";
import { Heading } from "./parts";

const ITEMS = [
  { icon: Calendar, title: "Calendar", subtitle: "Two-way sync", description: "Bookings block time, and blocked time stops bookings." },
  { icon: CreditCard, title: "Payments", subtitle: "Deposits", description: "Take a deposit when the client books." },
  { icon: MessageSquare, title: "Messages", subtitle: "Reminders", description: "A text goes out the day before." },
  { icon: Users, title: "Clients", subtitle: "History", description: "Every visit and note on one card." },
];

export default function Hub() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <Heading title="One booking, four jobs done" />
      <div className="mt-12">
      <HubDiagram
        items={ITEMS}
        center={<span className="grid size-full place-items-center text-lg font-bold text-primary">Slot</span>}
      />
      </div>
    </section>
  );
}
