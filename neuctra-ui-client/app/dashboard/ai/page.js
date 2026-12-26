"use client";

import { useState } from "react";
import { Badge, Button, Input } from "@neuctra/ui";
import { Check, ExternalLink, Gift, KeyRound, RotateCcw, Trash2 } from "lucide-react";
import { PageHeader, useDashboard } from "@/components/dashboard/DashboardShell";
import ProgressLine from "@/components/dashboard/ProgressLine";
import Panel from "@/components/dashboard/Panel";
import { Spotlight } from "@/components/ui/spotlight";
import { creditsLeft, isUnlimited } from "@/lib/limits";
import { PROVIDERS, readAISettings, saveAISettings } from "@/lib/studio/ai-settings";

const EMPTY = { provider: "groq", model: PROVIDERS[0].model, apiKey: "" };
const providerOf = (value) => PROVIDERS.find((item) => item.value === value) ?? PROVIDERS[0];
// The same rules the server checks (readUserAI in neuctra-ui-server/src/ai-client.js).
const MODEL = /^[\w.:/@-]{1,100}$/;
const KEY = /^\S{8,300}$/;

function SourceCard({ icon: Icon, title, subtitle, facts, active, children }) {
  return (
    <section aria-label={title} className={`relative flex flex-col overflow-hidden rounded-2xl border p-5 transition-colors ${active ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>
      <Spotlight color={active ? "var(--primary-foreground)" : undefined} />
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-lg transition-colors ${active ? "bg-primary-foreground text-primary" : "bg-muted text-foreground"}`}>
          <Icon size={16} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold">{title}</h2>
          <p className={`mt-0.5 break-words text-xs ${active ? "" : "text-secondary"}`}>{subtitle}</p>
        </div>
        {active && <Badge text="In use" size="sm" className="bg-primary-foreground text-primary" />}
      </div>
      <dl className="mt-5 space-y-3 text-xs">
        {facts.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-6">
            <dt className={active ? "" : "text-secondary"}>{label}</dt>
            <dd className="text-right font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      {children && <div className="mt-4">{children}</div>}
    </section>
  );
}

export default function AISettingsPage() {
  const { credits } = useDashboard();
  // The dashboard renders its pages only once the account has loaded, so this always runs in the browser.
  const [saved, setSaved] = useState(readAISettings);
  const [form, setForm] = useState(saved ?? EMPTY);
  const [status, setStatus] = useState("");

  const provider = providerOf(form.provider);
  const model = form.model.trim();
  const apiKey = form.apiKey.trim();
  const valid = MODEL.test(model) && KEY.test(apiKey);
  const unchanged = saved && saved.provider === form.provider && saved.model === model && saved.apiKey === apiKey;

  const edit = (patch) => {
    setForm({ ...form, ...patch });
    setStatus("");
  };
  // A key belongs to one provider: bring back the saved one, or start empty.
  const pick = (value) => edit(saved?.provider === value ? saved : { provider: value, model: providerOf(value).model, apiKey: "" });
  const save = (event) => {
    event.preventDefault();
    if (!valid || unchanged) return;
    const value = { provider: form.provider, model, apiKey };
    saveAISettings(value);
    setSaved(value);
    setForm(value);
    setStatus("Saved. Studio now uses your key.");
  };
  const remove = () => {
    saveAISettings(null);
    setSaved(null);
    setForm(EMPTY);
    setStatus("Key removed. Studio is back on the free AI.");
  };

  return (
    <>
      <PageHeader title="AI model" description="Choose which AI writes your Studio projects." />

      <div className="dash-enter grid gap-4 lg:grid-cols-2">
        <SourceCard
          icon={Gift}
          title="Free shared AI"
          subtitle="Works right away, nothing to set up"
          active={!saved}
          facts={[
            ["Cost", isUnlimited(credits.limit) ? "Unlimited credits" : credits.limit ? `Studio credits, ${creditsLeft(credits)} left` : "Studio credits"],
            ["Speed", "About 4,000 tokens a minute"],
            ["API key", "Not needed"],
          ]}
        >
          {credits.limit > 0 && <ProgressLine label="Credits used this month" used={credits.used} limit={credits.limit} inverted={!saved} />}
        </SourceCard>
        <SourceCard
          icon={KeyRound}
          title="Your own key"
          subtitle={saved ? `${providerOf(saved.provider).label} · ${saved.model}` : "Any of five providers, any of their models"}
          active={Boolean(saved)}
          facts={[
            ["Cost", "No credits, your provider bills you"],
            ["Speed", "Your provider's own limits"],
            ["API key", "Kept only in this browser"],
          ]}
        />
      </div>

      <Panel as="form" onSubmit={save} className="mt-4">
        <div className="grid lg:grid-cols-2">
          <fieldset className="min-w-0 p-5">
            <legend className="float-left mb-3 w-full text-sm font-semibold">Provider</legend>
            <div className="clear-both space-y-2">
              {PROVIDERS.map((item) => (
                <label key={item.value} className="group flex min-h-10 cursor-pointer items-center gap-2.5 rounded-lg border border-border px-3 py-1.5 transition-colors hover:border-primary has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary">
                  <input type="radio" name="provider" value={item.value} checked={form.provider === item.value} onChange={() => pick(item.value)} className="sr-only" />
                  <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center rounded-full border border-border text-transparent transition-colors group-has-checked:border-primary-foreground group-has-checked:bg-primary-foreground group-has-checked:text-primary">
                    <Check size={10} strokeWidth={3} />
                  </span>
                  <span className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between sm:gap-4">
                    <span className="block shrink-0 text-xs font-medium">{item.label}</span>
                    <span className="block truncate font-mono text-[11px] text-secondary group-has-checked:text-primary-foreground">{item.model}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex min-w-0 flex-col gap-4 p-5 max-lg:pt-0">
            <h2 className="text-sm font-semibold">Model and key</h2>
            <div>
              <Input
                size="sm"
                label="Model"
                name="model"
                value={form.model}
                onChange={(event) => edit({ model: event.target.value })}
                placeholder={provider.model}
                maxLength={100}
                spellCheck={false}
                autoComplete="off"
                error={model && !MODEL.test(model) ? "Use the model id only, without spaces." : undefined}
                helperText={`The model id exactly as ${provider.label} names it.`}
                required
              />
              {model !== provider.model && (
                <Button type="button" variant="ghost" size="xs" className="mt-2" onClick={() => edit({ model: provider.model })} iconBefore={<RotateCcw size={13} aria-hidden="true" />}>
                  Use {provider.model}
                </Button>
              )}
            </div>
            <div>
              <Input
                size="sm"
                label="API key"
                name="apiKey"
                type="password"
                autoComplete="off"
                value={form.apiKey}
                onChange={(event) => edit({ apiKey: event.target.value })}
                placeholder={provider.keyHint}
                maxLength={300}
                error={/\s/.test(apiKey) ? "A key has no spaces. Copy it again." : undefined}
                helperText="Studio sends it with each request and never stores it."
                required
              />
              <a href={provider.keysUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary">
                Get your {provider.label} key <ExternalLink size={13} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 px-5 pb-5">
          <p role="status" className="mr-auto text-xs text-secondary">
            {status || (unchanged ? "Studio is using this key." : valid ? "Save to start using this key." : "Add your key to switch from the free AI.")}
          </p>
          {saved && (
            <Button type="button" variant="outline" size="xs" onClick={remove} iconBefore={<Trash2 size={14} aria-hidden="true" />}>
              Remove key
            </Button>
          )}
          <Button type="submit" size="xs" disabled={!valid || Boolean(unchanged)}>
            Use my key
          </Button>
        </div>
      </Panel>
    </>
  );
}
