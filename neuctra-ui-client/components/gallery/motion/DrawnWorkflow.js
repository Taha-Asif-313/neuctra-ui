"use client";

import { CheckCheck, CreditCard, PackageCheck, ShoppingBag } from "lucide-react";
import ScrollFlowchart from "@/components/patterns/ScrollFlowchart";
import { Heading } from "./parts";

const STAGES = [
  { id: "order", label: "Trigger", title: "An order arrives", desc: "From the shop, the app or the till.", icon: ShoppingBag },
  { id: "pay", label: "Step 1", title: "Payment clears", desc: "Failed cards get one retry, then an email.", icon: CreditCard },
  { id: "split", label: "In parallel", title: "Two teams start at once", desc: "Neither waits for the other.", icon: PackageCheck, branches: [{ title: "Warehouse", desc: "Picks and packs" }, { title: "Support", desc: "Sends the receipt" }] },
  { id: "done", label: "Finish", title: "The order closes itself", desc: "Once the parcel is scanned at the door.", icon: CheckCheck },
];

export default function DrawnWorkflow() {
  return <ScrollFlowchart heading={<Heading title="What happens after “Buy”" />} stages={STAGES} />;
}
