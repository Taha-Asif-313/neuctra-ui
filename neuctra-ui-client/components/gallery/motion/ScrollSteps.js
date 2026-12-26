"use client";

import { Badge, Button } from "@neuctra/ui";
import { FileSearch, PenLine, Send } from "lucide-react";
import PinnedSteps from "@/components/patterns/PinnedSteps";
import { Heading, NamedProgress } from "./parts";

const Frame = ({ children }) => <div className="flex min-h-72 w-full flex-col justify-center gap-5 p-8">{children}</div>;

const STEPS = [
  { number: "1", title: "Read", subtitle: "Drop in the contract", desc: "Clauses are found and named for you.", icon: FileSearch, Visual: () => <Frame><NamedProgress label="Reading 18 pages" value={72} /></Frame> },
  { number: "2", title: "Mark up", subtitle: "Fix what matters", desc: "Risky wording comes with a safer suggestion.", icon: PenLine, Visual: () => <Frame><p className="text-sm leading-7 text-secondary">Payment is due within <del className="text-destructive">90 days</del> <ins className="font-medium text-primary no-underline">30 days</ins> of the invoice.</p></Frame> },
  { number: "3", title: "Send", subtitle: "Sign on any device", desc: "Both sides get the same final copy.", icon: Send, Visual: () => <Frame><Badge text="Ready to sign" className="self-start" /><Button className="self-start">Send for signature</Button></Frame> },
];

export default function ScrollSteps() {
  return <PinnedSteps heading={<Heading title="From draft to signed" />} steps={STEPS} />;
}
