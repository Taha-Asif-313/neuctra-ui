"use client";

import { useState } from "react";
import { Button, Input, Switch } from "@neuctra/ui";
import { Plus, X } from "lucide-react";

const CLIENTS = [{ name: "Roos Interiors", address: "Prinsengracht 48, Amsterdam" }, { name: "Kade Hotels", address: "Harbour Quay 3, Rotterdam" }, { name: "Soup Room", address: "19 Mill Street, Dublin" }];
const LINES = [{ id: 1, name: "Website design", count: 6, amount: 480 }, { id: 2, name: "Photo day", count: 1, amount: 650 }];
const TAX = 20; // percent
const MOST = 5; // lines that fit on the page
const money = (value) => value.toLocaleString("en-US", { style: "currency", currency: "USD" });
const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground";

export default function LiveInvoice() {
  const [client, setClient] = useState(0);
  const [lines, setLines] = useState(LINES);
  const [taxed, setTaxed] = useState(true);
  const [sent, setSent] = useState(false);
  const sum = lines.reduce((total, { count, amount }) => total + count * amount, 0);
  const tax = taxed ? (sum * TAX) / 100 : 0;
  const change = (next) => { setLines(next); setSent(false); };
  const edit = (id, part) => change(lines.map((line) => (line.id === id ? { ...line, ...part } : line)));
  // Empty or negative numbers count as zero.
  const number = (event) => Math.max(0, Number(event.target.value) || 0);
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 text-foreground sm:px-6 sm:py-20">
      <div className="grid gap-3 lg:grid-cols-[1.15fr_1fr]">
        <div className="grid content-between gap-6 rounded-3xl bg-muted p-5 sm:p-8">
          <h2 className="text-balance text-4xl font-bold leading-[1.02] tracking-[-0.045em] sm:text-5xl">Fill in the form, send the invoice</h2>
          <div role="group" aria-label="Who is it for" className="flex flex-wrap gap-2">{CLIENTS.map(({ name }, index) => <button key={name} type="button" aria-pressed={client === index} onClick={() => { setClient(index); setSent(false); }} className={`min-h-11 cursor-pointer rounded-full px-5 font-semibold transition-colors duration-300 ${focus} ${client === index ? "bg-foreground text-background" : "bg-background"}`}>{name}</button>)}</div>
          <ul className="grid gap-2">
            {lines.map(({ id, name, count, amount }, index) => (
              <li key={id} className="grid grid-cols-[1fr_1fr_auto] items-end gap-3 rounded-2xl bg-background p-4 sm:grid-cols-[1.7fr_.7fr_.9fr_auto]">
                <div className="max-sm:col-span-3"><Input label={`Line ${index + 1}`} value={name} maxLength={40} onChange={(event) => edit(id, { name: event.target.value })} /></div>
                <Input label="How many" type="number" min={0} value={count || ""} onChange={(event) => edit(id, { count: number(event) })} />
                <Input label="Each, $" type="number" min={0} value={amount || ""} onChange={(event) => edit(id, { amount: number(event) })} />
                <button type="button" aria-label={`Remove line ${index + 1}`} disabled={lines.length === 1} onClick={() => change(lines.filter((line) => line.id !== id))} className={`grid size-11 cursor-pointer place-items-center rounded-full hover:bg-muted disabled:cursor-default disabled:opacity-40 ${focus}`}><X size={18} aria-hidden="true" /></button>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-4"><Button variant="outline" className="rounded-full" disabled={lines.length >= MOST} onClick={() => change([...lines, { id: Math.max(...lines.map((line) => line.id)) + 1, name: "One more thing", count: 1, amount: 100 }])} iconBefore={<Plus size={17} aria-hidden="true" />}>Add a line</Button><Switch label={`Add ${TAX}% tax`} textClassName="mr-3 font-medium" checked={taxed} onCheckedChange={(on) => { setTaxed(on); setSent(false); }} /></div>
        </div>
        <div className="rounded-3xl bg-primary p-6 text-primary-foreground sm:p-9">
          <div className="flex justify-between gap-4 font-semibold"><p>Studio Lund</p><p>No. 242</p></div>
          <p className="mt-8 text-3xl font-bold tracking-tight">{CLIENTS[client].name}</p><p className="mt-1">{CLIENTS[client].address}</p>
          <ul className="mt-7 border-t-2 border-current">{lines.map(({ id, name, count, amount }) => <li key={id} className="flex justify-between gap-4 border-b border-primary-foreground/35 py-3"><span className="min-w-0 break-words"><b className="block font-semibold">{name || "Untitled"}</b><span className="text-sm">{count} × {money(amount)}</span></span><span className="font-semibold tabular-nums">{money(count * amount)}</span></li>)}</ul>
          {taxed && <p className="flex justify-between gap-4 py-3"><span>Tax, {TAX}%</span><span className="tabular-nums">{money(tax)}</span></p>}
          <p className="mt-6">Pay within 14 days</p><p aria-live="polite" className="break-words text-5xl font-bold tabular-nums tracking-[-0.05em] sm:text-6xl">{money(sum + tax)}</p>
          <Button size="lg" fullWidth disabled={!sum} onClick={() => setSent(true)} className="mt-7 rounded-full bg-background text-foreground hover:bg-background/90"><span aria-live="polite">{sent ? `Sent to ${CLIENTS[client].name}` : "Send it"}</span></Button>
        </div>
      </div>
    </section>
  );
}
