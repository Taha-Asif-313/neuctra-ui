"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, CopyButton, IconButton, Popover, Spinner } from "@neuctra/ui";
import { Plug } from "lucide-react";
import { SITE_URL } from "@/lib/seo/site";
import { STUDIOS, studioOf } from "@/lib/studio/builder";

function LinkPanel({ link, text, setup, setupLabel }) {
  return (
    <div className="w-72 max-w-full text-left">
      <p className="text-sm font-semibold text-foreground">Give this link to your AI</p>
      <p className="mt-1 text-xs leading-5 text-secondary">{text}</p>
      <div className="mt-3 flex items-center gap-2 rounded-lg border border-border bg-card py-1 pl-3 pr-1">
        <code className="min-w-0 flex-1 truncate font-mono text-xs text-foreground" title={link}>{link.replace("https://", "")}</code>
        <CopyButton size="sm" value={link} label="Copy" />
      </div>
      <Link href={setup} prefetch={false} className="mt-3 inline-block text-xs font-medium text-primary hover:underline">{setupLabel}</Link>
    </div>
  );
}

/** "Connect to AI": the link an assistant opens to get this block's or component's current code. */
export default function ConnectButton({ id }) {
  return (
    <Popover align="end" trigger={<Button size="sm" icon={<Plug size={15} aria-hidden="true" />}>Connect to AI</Button>}>
      <LinkPanel link={`${SITE_URL}/connect/${id}.md`} text="Paste it into Claude, Cursor or another assistant. It always opens the latest version." setup="/docs/mcp-http" setupLabel="Set up the MCP server" />
    </Popover>
  );
}

/**
 * The same for a saved Studio project. Private: it opens only through the hosted MCP with the owner's API key.
 * onSave: saves the open project first (the link opens the saved version) and returns its id, or null if it failed.
 */
export function ConnectProject({ item, onSave }) {
  const [state, setState] = useState("ready"); // ready | saving | failed
  const prepare = async (open) => {
    if (!open || !onSave) return;
    setState("saving");
    setState((await onSave()) ? "ready" : "failed");
  };
  const trigger = onSave
    ? <Button size="sm" variant="outline" className="text-xs max-sm:px-2.5!" aria-label="Connect to AI" iconBefore={<Plug size={14} aria-hidden="true" />}><span className="hidden sm:inline">Connect to AI</span></Button>
    : <IconButton size="sm" variant="ghost" aria-label={`Connect ${item.name} to AI`} title="Connect to AI" icon={<Plug size={14} aria-hidden="true" />} />;
  return (
    <Popover align="end" onOpenChange={prepare} trigger={trigger}>
      {state === "saving" ? (
        <Spinner size="sm" label="Saving your design" />
      ) : state === "failed" || !item.id ? (
        <p className="w-72 max-w-full text-left text-xs leading-5 text-secondary">Your design could not be saved, so there is no link yet. Close this, then try again.</p>
      ) : (
        <LinkPanel link={`${SITE_URL}${STUDIOS[studioOf(item.spec ?? item)].path}#${item.id}`} text="Paste it into Claude or another assistant and ask it to build this. It opens your last saved version. Only an assistant connected to the MCP with your API key can read it." setup="/docs/mcp-http" setupLabel="Set up the MCP server" />
      )}
    </Popover>
  );
}
