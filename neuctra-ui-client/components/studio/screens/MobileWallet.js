"use client";

import { useState } from "react";
import { IconButton, ToggleGroup } from "@neuctra/ui";
import { ArrowDownLeft, ArrowUpRight, Eye, EyeOff, Plus, ReceiptText } from "lucide-react";

const ACTIONS = [["Send", ArrowUpRight], ["Request", ArrowDownLeft], ["Top up", Plus], ["Bills", ReceiptText]];
const DAYS = [
  { day: "Today", items: [{ name: "Corner Grocer", note: "Food", amount: -23.4 }, { name: "Priya Nair", note: "Half of dinner", amount: 31 }] },
  { day: "Yesterday", items: [{ name: "City Trams", note: "Travel", amount: -4.8 }, { name: "Salary", note: "Foxglove Ltd", amount: 2640 }] },
  { day: "Monday", items: [{ name: "North Power", note: "Electricity", amount: -61.15 }, { name: "Page & Co", note: "Books", amount: -18.99 }] },
];
const money = (value) => value.toLocaleString("en-US", { style: "currency", currency: "USD" });

export default function MobileWallet() {
  const [hidden, setHidden] = useState(false);
  const [show, setShow] = useState("all");
  const days = DAYS.map((group) => ({ ...group, items: group.items.filter((item) => show === "all" || (show === "in") === item.amount > 0) })).filter((group) => group.items.length);
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col bg-primary text-primary-foreground">
      <header className="px-5 pb-7 pt-7">
        <div className="flex items-center justify-between"><h1 className="text-sm font-medium">Everyday account</h1><IconButton variant="ghost" size="md" aria-label={hidden ? "Show balance" : "Hide balance"} aria-pressed={hidden} onClick={() => setHidden(!hidden)} className="text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground" icon={hidden ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />} /></div>
        <p className="mt-1 text-5xl font-semibold tabular-nums tracking-tight">{hidden ? "••••••" : "$3,482.16"}</p>
        <div className="mt-7 grid grid-cols-4 gap-2">
          {ACTIONS.map(([name, Icon]) => <button key={name} type="button" className="flex flex-col items-center gap-2 rounded-xl text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"><span className="grid size-13 place-items-center rounded-full bg-primary-foreground text-primary"><Icon size={21} aria-hidden="true" /></span>{name}</button>)}
        </div>
      </header>
      <section aria-label="Payments" className="flex-1 rounded-t-3xl bg-background px-5 pb-6 pt-5 text-foreground">
        <ToggleGroup aria-label="Show" size="sm" fullWidth value={show} onChange={(value) => value && setShow(value)} options={[{ value: "all", label: "All" }, { value: "in", label: "Money in" }, { value: "out", label: "Money out" }]} />
        {days.map((group) => (
          <div key={group.day} className="mt-6">
            <h2 className="text-sm text-secondary">{group.day}</h2>
            <ul className="mt-1 divide-y divide-border">
              {group.items.map((item) => (
                <li key={item.name} className="flex items-center gap-3 py-3">
                  <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-muted text-sm font-semibold">{item.name[0]}</span>
                  <div className="min-w-0 flex-1"><p className="truncate font-medium">{item.name}</p><p className="text-sm text-secondary">{item.note}</p></div>
                  <span className={`font-medium tabular-nums ${item.amount > 0 ? "text-primary" : ""}`}>{hidden ? "••••" : `${item.amount > 0 ? "+" : ""}${money(item.amount)}`}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
