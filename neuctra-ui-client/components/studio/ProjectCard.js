import Link from "next/link";
import { IconButton } from "@neuctra/ui";
import { Trash2 } from "lucide-react";
import { ConnectProject } from "@/components/ConnectButton";
import { Spotlight } from "@/components/ui/spotlight";
import { STUDIOS, studioOf } from "@/lib/studio/builder";
import SiteThumb from "@/components/studio/SiteThumb";

// With the time, because projects often share a name.
const edited = (value) => {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : null;
};

/** A saved project: its drawn preview, name and last edit. Opens in Studio. */
export default function ProjectCard({ item, onDelete }) {
  const when = edited(item.updatedAt);
  return (
    <div>
      <Link href={`${STUDIOS[studioOf(item)].path}#${item.id}`} className="group relative block overflow-hidden rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
        <SiteThumb kind={studioOf(item) === "web" ? "site" : item.kind} accent={item.accent} headline={item.headline} name={item.name} />
        <Spotlight />
        <span className="sr-only">Open {item.name}</span>
      </Link>
      <div className="mt-3 flex items-center gap-2 px-1">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium">{item.name}</p>
          {when && <p className="mt-0.5 truncate text-[11px] text-secondary">Edited {when}</p>}
        </div>
        <ConnectProject item={item} />
        {onDelete && <IconButton size="sm" variant="ghost" aria-label={`Delete ${item.name}`} title="Delete" onClick={() => onDelete(item)} icon={<Trash2 size={14} aria-hidden="true" />} />}
      </div>
    </div>
  );
}
