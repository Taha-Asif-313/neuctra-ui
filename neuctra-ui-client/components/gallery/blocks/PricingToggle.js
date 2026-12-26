"use client";

import { useState } from "react";
import { Badge, Button, Price, ToggleGroup } from "@neuctra/ui";
import { Check } from "lucide-react";

const PLANS = [
  { name: "Solo", month: 0, year: 0, text: "For one person trying things out.", features: ["1 workspace", "3 projects", "Community help"] },
  { name: "Team", month: 18, year: 15, text: "For a team that ships every week.", features: ["Unlimited projects", "Roles and approvals", "Reply within a day", "Shared templates"], best: true },
  { name: "Company", month: 42, year: 35, text: "For several teams under one roof.", features: ["Everything in Team", "Single sign-on", "Audit log", "A named contact"] },
];

export default function PricingToggle() {
  const [billing, setBilling] = useState("year");
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 lg:py-28">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">Pay for people, not projects</h2>
          <p className="mt-4 text-secondary">Prices are per month. Yearly billing gives you two months free.</p>
        </div>
        <ToggleGroup value={billing} onChange={(value) => value && setBilling(value)} options={[{ value: "month", label: "Monthly" }, { value: "year", label: "Yearly" }]} />
      </div>
      <div className="mt-12 grid overflow-hidden rounded-2xl border border-border lg:grid-cols-3">
        {PLANS.map((plan) => (
          <div key={plan.name} className={`flex flex-col border-border p-8 max-lg:border-b max-lg:last:border-b-0 lg:border-r lg:last:border-r-0 ${plan.best ? "bg-primary/5" : ""}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-foreground">{plan.name}</h3>
              {plan.best && <Badge text="Most teams" variant="soft" />}
            </div>
            <p className="mt-2 text-sm text-secondary">{plan.text}</p>
            <Price value={plan[billing]} fractionDigits={0} period="/ person" size="lg" className="mt-8" />
            <ul className="mt-8 flex-1 space-y-3">
              {plan.features.map((feature) => (
                <li key={feature} className="flex gap-3 text-sm text-foreground"><Check size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />{feature}</li>
              ))}
            </ul>
            <Button size="lg" fullWidth variant={plan.best ? "default" : "outline"} className="mt-10">Choose {plan.name}</Button>
          </div>
        ))}
      </div>
    </section>
  );
}
