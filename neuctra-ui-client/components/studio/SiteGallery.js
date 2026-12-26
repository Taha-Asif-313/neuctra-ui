"use client";

import { useState } from "react";
import Link from "next/link";
import { EmptyState, Spinner } from "@neuctra/ui";
import { Plus, Wand2 } from "lucide-react";
import FormError from "@/components/account/FormError";
import ProjectCard from "@/components/studio/ProjectCard";
import { api } from "@/lib/account-api";
import ProgressLine from "@/components/dashboard/ProgressLine";
import { Spotlight } from "@/components/ui/spotlight";
import { creditsLeft, MAX_SITES } from "@/lib/limits";

/** The dashboard's list of saved websites. Each opens full-screen in /studio. */
export default function SiteGallery({ sites, reloadSites, credits }) {
  const [error, setError] = useState("");
  const left = creditsLeft(credits);
  const canCreate = (sites?.length || 0) < MAX_SITES;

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

  if (sites === null) return <Spinner label="Loading your projects" />;

  if (sites.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-6 sm:p-10">
        <EmptyState
          icon={<Wand2 size={28} aria-hidden="true" />}
          title="Make your first project"
          description="Drag sections and components onto a page, or let the AI build a website, an app or a system design from a short chat."
          action={
            canCreate ? (
              <Link href="/studio#new" className="inline-flex min-h-9 items-center gap-2 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary/90">
                <Plus size={16} aria-hidden="true" /> Start a project
              </Link>
            ) : null
          }
        />
      </div>
    );
  }

  return (
    <div className="dash-enter space-y-4">
      <div className="grid gap-x-10 gap-y-4 rounded-2xl border border-border p-4 sm:grid-cols-2">
        <ProgressLine label="Projects" used={sites.length} limit={MAX_SITES} />
        <ProgressLine label="Studio credits this month" used={credits.used} limit={credits.limit} />
      </div>
      <FormError error={error} />
      <ul className="grid gap-x-4 gap-y-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        <li>
          {canCreate ? (
            <Link
              href="/studio#new"
              className="group relative flex h-57 overflow-hidden w-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border p-6 text-secondary transition hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <Spotlight />
              <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:scale-110 motion-reduce:transition-none">
                <Plus size={18} aria-hidden="true" />
              </span>
              <span className="text-xs font-medium">New project</span>
              <span className="text-xs">{left === null ? "Unlimited credits" : `${left} credit${left === 1 ? "" : "s"} left this month`}</span>
            </Link>
          ) : (
            <div className="flex h-57 w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border p-6 text-center text-xs text-secondary">
              {`You can keep up to ${MAX_SITES} projects. Delete one to make another.`}
            </div>
          )}
        </li>
        {sites.map((item) => (
          <li key={item.id}><ProjectCard item={item} onDelete={remove} /></li>
        ))}
      </ul>
    </div>
  );
}
