"use client";

import { useState } from "react";
import Link from "next/link";
import { EmptyState, Spinner } from "@neuctra/ui";
import { Plus, Wand2 } from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import ProjectCard from "@/components/studio/ProjectCard";
import { api } from "@/lib/account-api";
import ProgressLine from "@/components/dashboard/ProgressLine";
import { Spotlight } from "@/components/ui/spotlight";
import { AI_CHAT, STUDIOS, studioOf } from "@/lib/studio/builder";
import { creditsLeft, MAX_SITES } from "@/lib/limits";

/** The dashboard's list of one Studio's saved projects. Each opens full-screen in that Studio. */
export default function SiteGallery({ studio, sites, reloadSites, credits }) {
  const { path } = STUDIOS[studio];
  const noun = STUDIOS[studio].noun;
  const own = sites?.filter((item) => studioOf(item) === studio);
  const [ask, setAsk] = useState(null);
  const left = creditsLeft(credits);
  const canCreate = (sites?.length || 0) < MAX_SITES;

  const remove = (item) => setAsk({
    title: `Delete "${item.name}"?`,
    description: "The project and its Connect to AI link are removed for good. This cannot be undone.",
    confirmLabel: "Delete",
    onConfirm: async () => {
      await api(`/studio/sites/${item.id}`, { method: "DELETE" });
      reloadSites();
    },
  });

  if (sites === null) return <Spinner label="Loading your projects" />;

  if (own.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-6 sm:p-10">
        <EmptyState
          icon={<Wand2 size={28} aria-hidden="true" />}
          title={`Make your first ${noun}`}
          description={!canCreate ? `You can keep up to ${MAX_SITES} projects, websites and apps together. Delete one to make another.` : studio !== "site" ? `Start from a blank ${noun} or a finished one, then edit its ${studio === "web" ? "pages" : "screens"}.` : "Start from a blank page or a finished one, and drag in the sections you want."}
          action={
            canCreate ? (
              <Link href={`${path}#new`} className="inline-flex min-h-9 items-center gap-2 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary/90">
                <Plus size={16} aria-hidden="true" /> New {noun}
              </Link>
            ) : null
          }
        />
      </div>
    );
  }

  return (
    <div className="dash-enter space-y-4">
      <div className={`grid gap-x-10 gap-y-4 rounded-2xl border border-border p-4 ${AI_CHAT ? "sm:grid-cols-2" : ""}`}>
        <ProgressLine label="Projects, websites and apps together" used={sites.length} limit={MAX_SITES} />
        {AI_CHAT && <ProgressLine label="Studio credits this month" used={credits.used} limit={credits.limit} />}
      </div>
      <ConfirmDialog ask={ask} onClose={() => setAsk(null)} />
      <ul className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        <li>
          {canCreate ? (
            <Link
              href={`${path}#new`}
              className="group relative flex h-57 overflow-hidden w-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border p-6 text-secondary transition hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <Spotlight />
              <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:scale-110 motion-reduce:transition-none">
                <Plus size={18} aria-hidden="true" />
              </span>
              <span className="text-xs font-medium">New {noun}</span>
              <span className="text-xs">{!AI_CHAT ? `Blank ${studio === "site" ? "page" : noun} or template` : left === null ? "Unlimited credits" : `${left} credit${left === 1 ? "" : "s"} left this month`}</span>
            </Link>
          ) : (
            <div className="flex h-57 w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border p-6 text-center text-xs text-secondary">
              {`You can keep up to ${MAX_SITES} projects. Delete one to make another.`}
            </div>
          )}
        </li>
        {own.map((item) => (
          <li key={item.id}><ProjectCard item={item} onDelete={remove} /></li>
        ))}
      </ul>
    </div>
  );
}
