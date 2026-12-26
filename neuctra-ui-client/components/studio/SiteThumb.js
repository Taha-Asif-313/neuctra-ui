import { Network, Smartphone } from "lucide-react";
import { ACCENTS } from "@/components/studio/site/options";

/** A small drawn preview of a saved project: a mini site, a phone or a diagram, in its accent. */
export default function SiteThumb({ kind = "site", accent, headline, name }) {
  const color = accent?.startsWith("#") ? accent : ACCENTS[accent] || ACCENTS.green;
  const frame = "block overflow-hidden rounded-2xl border border-border bg-background transition duration-300 group-hover:-translate-y-1 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0";
  const badge = (Icon, label) => (
    <span className="absolute left-3 top-3 z-10 flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-zinc-700">
      <Icon size={11} aria-hidden="true" /> {label}
    </span>
  );

  if (kind === "app") {
    return (
      <span aria-hidden="true" className={`${frame} light relative flex h-56 items-end justify-center bg-zinc-50`}>
        {badge(Smartphone, "App")}
        <span className="block h-48 w-28 overflow-hidden rounded-t-[1.4rem] border-[5px] border-b-0 border-zinc-800 bg-white p-2.5 text-zinc-900">
          <span className="block truncate text-[9px] font-bold">{name}</span>
          <span className="mt-2 block h-10 rounded-lg" style={{ background: color }} />
          <span className="mt-2 flex gap-1.5"><span className="h-8 flex-1 rounded-md bg-zinc-100" /><span className="h-8 flex-1 rounded-md bg-zinc-100" /></span>
          {[0, 1, 2].map((n) => (
            <span key={n} className="mt-1.5 flex items-center gap-1.5"><span className="size-4 rounded" style={{ background: color, opacity: 0.25 }} /><span className="h-1.5 flex-1 rounded-full bg-zinc-200" /></span>
          ))}
        </span>
      </span>
    );
  }

  if (kind === "architecture") {
    const box = (x, y) => <rect x={x} y={y} width="46" height="22" rx="6" fill="#fff" stroke="#cbd5e1" />;
    return (
      <span aria-hidden="true" className={`${frame} light relative block h-56 bg-white`}>
        {badge(Network, "Architecture")}
        <svg viewBox="0 0 240 150" className="absolute inset-x-0 bottom-4 mx-auto w-11/12">
          <path d="M56 45 C80 45 80 30 97 30 M56 45 C80 45 80 75 97 75 M143 30 C160 30 160 55 177 55 M143 75 C160 75 160 100 177 100 M143 75 C160 75 160 55 177 55" fill="none" stroke={color} strokeWidth="1.5" />
          {box(10, 34)}{box(97, 19)}{box(97, 64)}{box(177, 44)}{box(177, 89)}
          {[[18, 41], [105, 26], [105, 71], [185, 51], [185, 96]].map(([x, y]) => <rect key={x + y} x={x} y={y} width="8" height="8" rx="2" fill={color} opacity="0.35" />)}
        </svg>
        <span className="absolute inset-x-4 top-11 line-clamp-2 text-xs font-semibold text-zinc-800">{headline || name}</span>
      </span>
    );
  }

  return (
    <span aria-hidden="true" className={`${frame} relative`}>
      <span className="flex items-center gap-1.5 border-b border-border bg-muted px-3 py-2">
        <span className="size-2 rounded-full bg-border" />
        <span className="size-2 rounded-full bg-border" />
        <span className="size-2 rounded-full bg-border" />
      </span>
      {/* A light mini-site in any theme, like the real preview. */}
      <span className="light block bg-white p-5 text-zinc-900">
        <span className="flex items-center justify-between">
          <span className="text-[10px] font-semibold">{name}</span>
          <span className="h-3 w-10 rounded-sm" style={{ background: color }} />
        </span>
        <span className="mt-6 block h-1.5 w-14 rounded-full opacity-70" style={{ background: color }} />
        <span className="mt-2 line-clamp-2 block min-h-10 text-sm font-bold leading-5">{headline || name}</span>
        <span className="mt-3 block h-1.5 w-4/5 rounded-full bg-zinc-200" />
        <span className="mt-1.5 block h-1.5 w-3/5 rounded-full bg-zinc-200" />
        <span className="mt-4 block h-5 w-16 rounded" style={{ background: color }} />
      </span>
    </span>
  );
}
