"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Button, ToggleGroup } from "@neuctra/ui";
import gallery from "@/lib/gallery/items";

/** One picture per theme. The hidden one is lazy, so the browser never fetches it. */
function Shot({ id, suffix = "", className = "", eager = false }) {
  return ["light", "dark"].map((theme) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img key={theme} src={`/gallery/${id}${suffix}-${theme}.webp`} alt="" width={720} height={450} loading={eager && theme === "light" ? "eager" : "lazy"} decoding="async" fetchPriority={eager && theme === "light" ? "high" : undefined} className={`${theme === "light" ? "dark:hidden" : "hidden dark:block"} ${className}`} />
  ));
}

function CardText({ item }) {
  return (
    <div className="flex items-start justify-between gap-4 pt-4">
      <div>
        <h3 className="font-semibold text-foreground">
          <Link href={gallery.hrefOf(item)} prefetch={false} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-primary">{item.title}</Link>
        </h3>
        <p className="mt-1 text-sm leading-6 text-secondary">{item.description}</p>
      </div>
      <ArrowUpRight size={18} aria-hidden="true" className="mt-1 shrink-0 text-muted-foreground transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
    </div>
  );
}

const frame = "overflow-hidden rounded-xl border border-border bg-card transition-colors group-hover:border-primary/60";

function BlockCard({ item }) {
  return (
    <li className="group relative">
      <div className={`${frame} aspect-[8/5]`}>
        <Shot id={item.id} className="size-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none" />
      </div>
      <CardText item={item} />
    </li>
  );
}

/** Hover or focus scrolls the whole site inside its browser and phone frames. */
function TemplateCard({ item, eager }) {
  const scroll = "absolute inset-x-0 top-0 h-auto w-full transition-transform duration-[1200ms] ease-out group-focus-within:-translate-y-[calc(100%-100cqh)] group-focus-within:duration-[7s] group-focus-within:ease-linear group-hover:-translate-y-[calc(100%-100cqh)] group-hover:duration-[7s] group-hover:ease-linear motion-reduce:!transform-none";
  return (
    <li className="group relative">
      <div className="relative pb-6 pr-6 sm:pr-10">
        <div className={frame}>
          <div aria-hidden="true" className="flex h-8 items-center gap-1.5 border-b border-border px-3">
            {[0, 1, 2].map((dot) => <span key={dot} className="size-2 rounded-full bg-border" />)}
          </div>
          <div className="relative aspect-[4/3] overflow-hidden [container-type:size]"><Shot id={item.id} suffix="-full" className={scroll} eager={eager} /></div>
        </div>
        <div className="absolute bottom-0 right-0 w-[24%] overflow-hidden rounded-[1.1rem] border-4 border-foreground bg-background">
          <div className="relative aspect-[9/18] overflow-hidden [container-type:size]"><Shot id={item.id} suffix="-phone" className={scroll} /></div>
        </div>
      </div>
      <CardText item={item} />
    </li>
  );
}

/** Starts as a plan and turns into the built screen on hover, focus or with the switch. */
function LayoutCard({ item, built }) {
  return (
    <li className="group relative">
      <div className={`${frame} relative aspect-[8/5]`}>
        <Shot id={item.id} className="size-full object-cover object-top" />
        <svg aria-hidden="true" viewBox="0 0 100 62" className={`absolute inset-0 size-full bg-card text-primary transition-[clip-path] duration-700 ease-in-out motion-reduce:transition-none ${built ? "[clip-path:inset(0_0_0_100%)]" : "[clip-path:inset(0)] group-focus-within:[clip-path:inset(0_0_0_100%)] group-hover:[clip-path:inset(0_0_0_100%)]"}`}>
          {item.wire.map(([x, y, width, height, label], index) => (
            <g key={index}>
              <rect x={x + 0.6} y={y + 0.6} width={width - 1.2} height={height - 1.2} rx="1.2" fill="currentColor" fillOpacity={label ? 0.12 : 0.05} stroke="currentColor" strokeWidth=".35" strokeOpacity=".7" />
              {label && <text x={x + width / 2} y={y + height / 2 + 1} textAnchor="middle" fontSize="2.7" className="fill-foreground">{label}</text>}
            </g>
          ))}
        </svg>
      </div>
      <CardText item={item} />
    </li>
  );
}

const GRID = {
  blocks: "grid gap-x-6 gap-y-10 sm:grid-cols-2 2xl:grid-cols-3",
  templates: "grid gap-x-10 gap-y-14 lg:grid-cols-2",
  layouts: "grid gap-x-6 gap-y-10 sm:grid-cols-2 2xl:grid-cols-3",
};

export default function GalleryIndex({ area }) {
  const [group, setGroup] = useState("All");
  const [built, setBuilt] = useState("plan");
  const items = gallery.inArea(area);
  const groups = gallery.groupsOf(area);

  return (
    <>
      {groups.length > 1 && (
        <div className="sticky top-14 z-20 -mx-4 mb-10 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background/90 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
          <div role="group" aria-label="Filter" className="-mx-1 flex max-w-full gap-1 overflow-x-auto p-1">
            {["All", ...groups].map((name) => (
              <Button key={name} size="xs" variant={group === name ? "default" : "ghost"} aria-pressed={group === name} onClick={() => setGroup(name)} className="shrink-0">
                {name} <span className="ml-1 tabular-nums">{name === "All" ? items.length : items.filter((item) => item.group === name).length}</span>
              </Button>
            ))}
          </div>
          {area === "layouts" && <ToggleGroup size="sm" value={built} onChange={(value) => value && setBuilt(value)} options={[{ value: "plan", label: "Plans" }, { value: "built", label: "Built" }]} />}
        </div>
      )}
      <div className="space-y-16">
        {groups.filter((name) => group === "All" || group === name).map((name) => (
          <section key={name} aria-labelledby={`group-${name.replaceAll(" ", "-")}`}>
            <h2 id={`group-${name.replaceAll(" ", "-")}`} className={groups.length > 1 ? "mb-6 text-xl font-semibold tracking-tight text-foreground" : "sr-only"}>{name}</h2>
            <ul className={GRID[area]}>
              {items.filter((item) => item.group === name).map((item, index) => {
                if (area === "templates") return <TemplateCard key={item.id} item={item} eager={index === 0 && name === groups[0]} />;
                return area === "layouts" ? <LayoutCard key={item.id} item={item} built={built === "built"} /> : <BlockCard key={item.id} item={item} />;
              })}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
