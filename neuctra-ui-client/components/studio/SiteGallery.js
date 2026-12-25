"use client";

import { useState } from "react";
import Link from "next/link";
import { EmptyState, Spinner } from "@neuctra/ui";
import { Plus, Trash2, Wand2 } from "lucide-react";
import FormError from "@/components/account/FormError";
import SiteThumb from "@/components/studio/SiteThumb";
import { api } from "@/lib/account-api";
import { creditsLeft, isUsedUp } from "@/lib/limits";

const MAX_SITES = 20;
const edited = (value) => {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString() : null;
};

/** The dashboard's list of saved websites. Each opens full-screen in /studio. */
export default function SiteGallery({ sites, reloadSites, credits }) {
  const [error, setError] = useState("");
  const left = creditsLeft(credits);
  const canCreate = !isUsedUp(credits) && (sites?.length || 0) < MAX_SITES;

  async function remove(item) {
    if (!window.confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    setError("");
    try {
      await api(`/studio/sites/${item.id}`, { method: "DELETE" });
      reloadSites();
    } catch (err) {
      setError(err.message);
    }
  }

  if (sites === null) return <Spinner label="Loading your websites" />;

  if (sites.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-10">
        <EmptyState
          icon={<Wand2 size={28} aria-hidden="true" />}
          title="Your first project is a few answers away"
          description="Studio builds a website, a mobile app design or a system architecture from a short chat, then you change it by asking."
          action={
            canCreate ? (
              <Link href="/studio#new" className="inline-flex min-h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
                <Plus size={16} aria-hidden="true" /> Start a project
              </Link>
            ) : null
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <FormError error={error} />
      <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        <li>
          {canCreate ? (
            <Link
              href="/studio#new"
              className="group flex h-full min-h-56 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border p-6 text-secondary transition hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform group-hover:scale-110 motion-reduce:transition-none">
                <Plus size={22} aria-hidden="true" />
              </span>
              <span className="text-sm font-medium">New project</span>
              <span className="text-xs">{left === null ? "Unlimited credits" : `${left} credit${left === 1 ? "" : "s"} left this month`}</span>
            </Link>
          ) : (
            <div className="flex h-full min-h-56 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border p-6 text-center text-sm text-secondary">
              {sites.length >= MAX_SITES ? `You can keep up to ${MAX_SITES} projects. Delete one to make another.` : "No credits left this month. You can still edit colours and layouts."}
            </div>
          )}
        </li>
        {sites.map((item) => (
          <li key={item.id} className="group relative">
            <Link href={`/studio#${item.id}`} className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
              <SiteThumb kind={item.kind} accent={item.accent} headline={item.headline} name={item.name} />
              <span className="mt-3 block px-1 font-medium">{item.name}</span>
              {edited(item.updatedAt) && <span className="block px-1 text-xs text-secondary">Edited {edited(item.updatedAt)}</span>}
            </Link>
            <button
              type="button"
              onClick={() => remove(item)}
              aria-label={`Delete ${item.name}`}
              className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-md border border-border bg-background text-secondary opacity-0 transition hover:text-red-600 focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
            >
              <Trash2 size={16} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
