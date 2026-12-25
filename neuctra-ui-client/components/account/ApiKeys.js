"use client";

import { useState } from "react";
import { Button, Callout, CodeBlock, CopyButton, EmptyState, Input, Spinner } from "@neuctra/ui";
import { KeyRound } from "lucide-react";
import FormError from "@/components/account/FormError";
import { api, MCP_URL } from "@/lib/account-api";

const connectTabs = (key) => {
  const token = key || "YOUR_API_KEY";
  return [
    { label: "Claude Code", language: "bash", code: `claude mcp add --transport http neuctra-ui ${MCP_URL} --header "Authorization: Bearer ${token}"` },
    {
      label: "Cursor / other clients",
      language: "json",
      code: JSON.stringify({ mcpServers: { "neuctra-ui": { url: MCP_URL, headers: { Authorization: `Bearer ${token}` } } } }, null, 2),
    },
  ];
};

export default function ApiKeys({ keys, reload, canCreate }) {
  const [newKey, setNewKey] = useState("");
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);

  async function create(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setError("");
    setCreating(true);
    try {
      const { key } = await api("/keys", { method: "POST", body: { name: new FormData(form).get("name") || "Default" } });
      setNewKey(key);
      form.reset();
      await reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  }

  async function revoke(id, name) {
    if (!window.confirm(`Revoke "${name}"? Tools using it stop working at once.`)) return;
    setError("");
    try {
      await api(`/keys/${id}`, { method: "DELETE" });
      await reload();
    } catch (err) {
      setError(err.message);
    }
  }

  const tabs = connectTabs(newKey);

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
      <section aria-labelledby="keys-heading" className="rounded-2xl border border-border p-6">
        <h2 id="keys-heading" className="text-lg font-semibold tracking-tight">Your keys</h2>
        <p className="mt-1 text-sm leading-6 text-secondary">Each key connects one tool or machine. Anyone with a key uses your plan, so keep it secret.</p>
        <div className="mt-6 space-y-6">
          <FormError error={error} />

          {newKey && (
            <Callout type="success" variant="soft" title="Copy your new key now">
              <p className="text-sm">It is shown only once. If you lose it, revoke it and create another.</p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <code className="break-all rounded-md bg-foreground/5 px-3 py-2 font-mono text-sm">{newKey}</code>
                <CopyButton value={newKey} label="Copy key" />
              </div>
            </Callout>
          )}

          {keys === null ? (
            <Spinner size="sm" label="Loading keys" />
          ) : keys.length === 0 ? (
            <EmptyState size="sm" icon={<KeyRound size={24} aria-hidden="true" />} title="No keys yet" description={canCreate ? "Create one to connect your AI tool." : "Verify your email to create keys."} />
          ) : (
            <ul className="divide-y divide-border rounded-xl border border-border">
              {keys.map((key) => (
                <li key={key.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-foreground/5 text-secondary">
                      <KeyRound size={16} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-medium">{key.name}</p>
                      <p className="font-mono text-xs text-secondary">{key.prefix}… · created {new Date(key.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => revoke(key.id, key.name)}>Revoke</Button>
                </li>
              ))}
            </ul>
          )}

          {canCreate && (
            <form onSubmit={create} className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <Input id="key-name" name="name" label="New key name" placeholder="e.g. Work laptop" maxLength={60} />
              </div>
              <Button type="submit" loading={creating} loadingText="Creating">Create key</Button>
            </form>
          )}
        </div>
      </section>

      <section aria-labelledby="connect-heading" className="rounded-2xl border border-border p-6">
        <h2 id="connect-heading" className="text-lg font-semibold tracking-tight">Connect your AI tool</h2>
        <p className="mt-1 text-sm leading-6 text-secondary">Run this once. {newKey ? "Your new key is already filled in." : "Replace YOUR_API_KEY with a key."} Then ask your assistant to design a page with Neuctra UI.</p>
        <div className="mt-6">
          <CodeBlock code={tabs[0].code} tabs={tabs} copyable wrap size="sm" />
        </div>
      </section>
    </div>
  );
}
