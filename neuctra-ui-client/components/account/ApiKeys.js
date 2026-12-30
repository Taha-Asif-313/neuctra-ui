"use client";

import { useState } from "react";
import { Button, CodeBlock, CopyButton, EmptyState, Input, Spinner } from "@neuctra/ui";
import { KeyRound, Plus } from "lucide-react";
import Panel from "@/components/dashboard/Panel";
import ProgressLine from "@/components/dashboard/ProgressLine";
import ConfirmDialog from "@/components/ConfirmDialog";
import FormError from "@/components/account/FormError";
import { api, MCP_URL } from "@/lib/account-api";
import { MAX_KEYS } from "@/lib/limits";

const PROMPT = "Design a landing page for my business with Neuctra UI.";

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
  const [ask, setAsk] = useState(null);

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

  function closeNewKey() {
    setNewKey("");
    // The button that had focus is gone, so keyboard users land back at the top of this panel.
    document.getElementById("keys-heading")?.focus();
  }

  const revoke = ({ id, name, prefix }) => setAsk({
    title: `Revoke "${name}"?`,
    description: "Tools using this key stop working at once. This cannot be undone.",
    confirmLabel: "Revoke",
    onConfirm: async () => {
      await api(`/keys/${id}`, { method: "DELETE" });
      if (newKey.startsWith(prefix)) setNewKey("");
      await reload();
    },
  });

  const tabs = connectTabs(newKey);

  return (
    <div className="dash-enter grid gap-4 xl:grid-cols-2">
      <ConfirmDialog ask={ask} onClose={() => setAsk(null)} />
      <Panel aria-labelledby="keys-heading">
        <h2 id="keys-heading" tabIndex={-1} className="text-sm font-semibold outline-none">Your keys</h2>
        <p className="mt-1 text-xs leading-5 text-secondary">Use one key per tool or machine. Anyone with a key uses your plan, so keep it secret.</p>
        <div className="mt-5 space-y-4">
          {keys && <ProgressLine label="Keys" used={keys.length} limit={MAX_KEYS} />}
          {canCreate && (
            <form onSubmit={create} className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <Input size="sm" id="key-name" name="name" label="New key name" placeholder="e.g. Work laptop" maxLength={60} />
              </div>
              <Button type="submit" size="xs" loading={creating} loadingText="Creating" iconBefore={<Plus size={14} aria-hidden="true" />}>Create key</Button>
            </form>
          )}
          <FormError error={error} />

          {newKey && (
            <div role="status" className="rounded-xl border border-primary p-4">
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <KeyRound size={16} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">Copy your new key now</p>
                  <p className="mt-0.5 text-xs leading-5 text-secondary">It is shown only once. If you lose it, revoke it and create another.</p>
                </div>
              </div>
              <code className="mt-4 block select-all break-all rounded-lg bg-muted px-3 py-2.5 font-mono text-xs leading-5">{newKey}</code>
              <div className="mt-3 flex gap-2">
                <CopyButton
                  value={newKey}
                  label="Copy key"
                  className="flex-1 justify-center bg-primary text-xs text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground focus-visible:ring-offset-2"
                  iconClassName="text-primary-foreground"
                />
                <Button variant="outline" size="xs" className="h-9 px-5" onClick={closeNewKey}>Done</Button>
              </div>
            </div>
          )}

          {keys === null ? (
            <Spinner size="sm" label="Loading keys" />
          ) : keys.length === 0 ? (
            <EmptyState size="sm" icon={<KeyRound size={24} aria-hidden="true" />} title="No keys yet" description={canCreate ? "Name your first key above to connect your AI tool." : "Verify your email to create keys."} />
          ) : (
            <ul className="space-y-2">
              {keys.map((key) => (
                <li key={key.id} className="flex items-center gap-3 rounded-xl bg-muted px-3 py-2.5">
                  <span className="hidden size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground sm:flex">
                    <KeyRound size={14} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium">{key.name}</p>
                    <p className="mt-0.5 text-[11px] text-secondary"><span className="block font-mono sm:mr-2 sm:inline">{key.prefix}…</span>Created {new Date(key.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</p>
                  </div>
                  <Button variant="outline" size="xs" aria-label={`Revoke ${key.name}`} onClick={() => revoke(key)}>Revoke</Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Panel>

      <Panel aria-labelledby="connect-heading">
        <h2 id="connect-heading" className="text-sm font-semibold">Connect your AI tool</h2>
        <p className="mt-1 text-xs leading-5 text-secondary">{newKey ? "Your new key is already filled in below." : "Replace YOUR_API_KEY with one of your keys."}</p>
        <div className="mt-5 space-y-5">
          <div>
            <h3 className="mb-2 text-xs font-medium">Run or paste this once</h3>
            <CodeBlock code={tabs[0].code} tabs={tabs} copyable wrap size="sm" />
          </div>
          <div>
            <h3 className="mb-2 text-xs font-medium">Then ask your assistant</h3>
            <div className="flex items-center gap-3 rounded-xl bg-muted py-1.5 pl-3 pr-1.5">
              <p className="min-w-0 flex-1 text-xs leading-5">{PROMPT}</p>
              <CopyButton value={PROMPT} />
            </div>
          </div>
        </div>
      </Panel>
    </div>
  );
}
