"use client";

import { useEffect, useState } from "react";
import { Button, Card, Input, Select } from "@neuctra/ui";
import { ExternalLink, KeyRound, Save, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/dashboard/DashboardShell";
import { PROVIDERS, readAISettings, saveAISettings } from "@/lib/studio/ai-settings";

const EMPTY = { provider: "groq", model: PROVIDERS[0].model, apiKey: "" };

export default function AISettingsPage() {
  const [form, setForm] = useState(EMPTY);
  const [saved, setSaved] = useState(null);
  const [status, setStatus] = useState("");
  useEffect(() => {
    const current = readAISettings();
    setSaved(current);
    if (current) setForm(current);
  }, []);
  const provider = PROVIDERS.find((item) => item.value === form.provider) ?? PROVIDERS[0];
  const valid = form.model.trim() && form.apiKey.trim().length >= 8;

  const save = (event) => {
    event.preventDefault();
    if (!valid) return;
    const value = { provider: form.provider, model: form.model.trim(), apiKey: form.apiKey.trim() };
    saveAISettings(value);
    setSaved(value);
    setStatus("Saved. Studio now uses your key, and no credits are spent.");
  };
  const remove = () => {
    saveAISettings(null);
    setSaved(null);
    setForm(EMPTY);
    setStatus("Removed. Studio is back on the free shared AI.");
  };

  return (
    <>
      <PageHeader title="AI model" description="Use your own AI provider and model for Studio. Without one, Studio uses its free shared AI, which is paced to about 4,000 tokens a minute." />
      <Card className="max-w-2xl" padding="lg">
        <form onSubmit={save} className="space-y-5">
          <Select
            label="Provider"
            name="provider"
            value={form.provider}
            onValueChange={(value) => setForm({ ...form, provider: value, model: PROVIDERS.find((item) => item.value === value)?.model ?? "" })}
            options={PROVIDERS.map(({ value, label }) => ({ value, label }))}
          />
          <Input label="Model" name="model" value={form.model} onChange={(event) => setForm({ ...form, model: event.target.value })} placeholder={provider.model} maxLength={100} helperText="The model id exactly as your provider names it." required />
          <Input
            label="API key"
            name="apiKey"
            type="password"
            autoComplete="off"
            value={form.apiKey}
            onChange={(event) => setForm({ ...form, apiKey: event.target.value })}
            placeholder={provider.keyHint}
            maxLength={300}
            helperText="Kept only in this browser. Studio sends it with each request and never stores it."
            required
          />
          <a href={provider.keysUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary">
            <KeyRound size={14} aria-hidden="true" /> Get a {provider.label} key <ExternalLink size={13} aria-hidden="true" />
          </a>
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-5">
            <Button type="submit" disabled={!valid} iconBefore={<Save size={16} aria-hidden="true" />}>
              Save
            </Button>
            {saved && (
              <Button type="button" variant="ghost" onClick={remove} iconBefore={<Trash2 size={16} aria-hidden="true" />}>
                Remove my key
              </Button>
            )}
            <p aria-live="polite" className="text-sm text-secondary">
              {status || (saved ? `Using ${PROVIDERS.find((item) => item.value === saved.provider)?.label} · ${saved.model}` : "Using Studio's free shared AI")}
            </p>
          </div>
        </form>
      </Card>
    </>
  );
}
