"use client";

import { useState } from "react";
import { Button, FormSection, Input, SettingRow, Switch } from "@neuctra/ui";

const TABS = ["Profile", "Alerts", "Danger zone"];

export default function AppSettings() {
  const [tab, setTab] = useState(TABS[0]);
  const [alerts, setAlerts] = useState({ mentions: true, digest: false, product: false });
  const [saved, setSaved] = useState(false);
  const toggle = (key) => (value) => setAlerts((state) => ({ ...state, [key]: value }));
  return (
    <main className="mx-auto min-h-dvh max-w-5xl bg-background px-5 py-10">
      <h1 className="text-3xl font-semibold tracking-tight text-foreground">Settings</h1>
      <div className="mt-8 grid gap-10 md:grid-cols-[12rem_1fr]">
        <nav aria-label="Settings" className="flex gap-1 overflow-x-auto max-md:border-b max-md:border-border max-md:pb-2 md:flex-col">
          {TABS.map((name) => <button key={name} type="button" aria-current={tab === name ? "page" : undefined} onClick={() => setTab(name)} className="shrink-0 rounded-md px-3 py-2 text-left text-sm font-medium text-secondary hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary aria-[current=page]:bg-muted aria-[current=page]:text-foreground">{name}</button>)}
        </nav>
        {tab === "Profile" && (
          <form onSubmit={(event) => { event.preventDefault(); setSaved(true); }} onChange={() => setSaved(false)}>
            <FormSection title="Profile" description="Your team sees this.">
              <Input label="Name" defaultValue="Mika Sato" /><Input label="Role" defaultValue="Design" /><Input label="Email" type="email" defaultValue="mika@example.com" />
            </FormSection>
            <div className="mt-6 flex items-center gap-4"><Button type="submit">Save changes</Button><p role="status" className="text-sm text-secondary">{saved && "Saved"}</p></div>
          </form>
        )}
        {tab === "Alerts" && (
          <section aria-label="Alerts" className="divide-y divide-border">
            <SettingRow label="Mentions" description="When someone writes your name." control={<Switch aria-label="Mentions" checked={alerts.mentions} onCheckedChange={toggle("mentions")} />} />
            <SettingRow label="Weekly digest" description="One email, every Monday." control={<Switch aria-label="Weekly digest" checked={alerts.digest} onCheckedChange={toggle("digest")} />} />
            <SettingRow label="Product news" description="A few times a year." control={<Switch aria-label="Product news" checked={alerts.product} onCheckedChange={toggle("product")} />} />
          </section>
        )}
        {tab === "Danger zone" && <section className="rounded-xl border border-destructive/50 p-6"><h2 className="font-semibold text-foreground">Delete this account</h2><p className="mt-2 text-sm leading-6 text-secondary">Your files are removed after 30 days. Until then you can come back.</p><Button variant="destructive" className="mt-5">Delete account</Button></section>}
      </div>
    </main>
  );
}
