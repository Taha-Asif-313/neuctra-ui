"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Badge, Button } from "@neuctra/ui";
import { ArrowRight, Wand2 } from "lucide-react";

/** The first screen of the template, small: the user's own name and colour over the template's photos. */
function Mini({ template, name }) {
  const { photos, style, items } = template;
  const block = items.find((id) => id.includes("hero")) ?? items[0];
  return (
    <span aria-hidden="true" className="block aspect-[8/5] overflow-hidden border-b border-border bg-muted">
      {photos ? (
        <span className="flex h-full flex-col gap-1.5 p-2">
          <span className="flex items-center justify-between gap-2 px-1">
            <span className="truncate text-[11px] font-semibold text-foreground">{name}</span>
            {/* The template's own brand colour, so the literal value is the point. */}
            <span className="h-2.5 w-8 shrink-0 rounded-full" style={{ background: style.color }} />
          </span>
          <span className="grid min-h-0 flex-1 grid-cols-[1.6fr_1fr] grid-rows-2 gap-1.5">
            {photos.slice(0, 3).map(([file], index) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={file} src={`/gallery/photos/${file}.webp`} alt="" width={400} height={250} loading="lazy" className={`size-full min-h-0 rounded-md object-cover ${index === 0 ? "row-span-2" : ""}`} />
            ))}
          </span>
        </span>
      ) : ["light", "dark"].map((theme) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={theme} src={`/gallery/${block}-${theme}.webp`} alt="" width={720} height={450} loading="lazy" className={`size-full object-cover object-top ${theme === "light" ? "dark:hidden" : "hidden dark:block"}`} />
      ))}
    </span>
  );
}

/** Templates as cards: the ones that suit this business first, the rest by kind of business. */
export default function TemplatePicker({ templates, suggested, name, value, onPick, onOwn }) {
  const groups = [...new Set(templates.map((template) => template.group).filter(Boolean))];
  const [group, setGroup] = useState(suggested.length ? "For you" : "All");
  const filters = [...(suggested.length ? ["For you"] : []), "All", ...groups];
  const shown = group === "For you" ? suggested.map((id) => templates.find((template) => template.id === id)) : templates.filter((template) => group === "All" || template.group === group);
  return (
    <div className="flex max-h-[62dvh] min-h-0 shrink-0 flex-col border-t border-border">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 p-3">
        {filters.length > 1 ? (
          <div role="group" aria-label="Kind of business" className="-m-1 flex max-w-full gap-1 overflow-x-auto p-1">
            {filters.map((item) => (
              <Button key={item} type="button" size="xs" variant={group === item ? "default" : "ghost"} aria-pressed={group === item} onClick={() => setGroup(item)} className="shrink-0">{item}</Button>
            ))}
          </div>
        ) : <span />}
        <Button type="button" size="xs" variant="outline" onClick={onOwn} iconBefore={<Wand2 size={13} aria-hidden="true" />}>No template, design it for me</Button>
      </div>
      <ul key={group} aria-label="Templates" className="grid min-h-0 auto-rows-max grid-cols-2 gap-3 overflow-y-auto px-3 pb-3 pt-1 sm:grid-cols-3">
        {shown.map((template, index) => (
          <motion.li key={template.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 220, damping: 24, delay: Math.min(index, 8) * 0.04 }} className="flex">
            <button type="button" aria-pressed={value === template.id} onClick={() => onPick(template.id)} className="group flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-left transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-pressed:border-primary">
              <Mini template={template} name={name} />
              <span className="flex flex-1 flex-col items-start p-3">
                {suggested[0] === template.id && <Badge text="Best match" size="sm" className="mb-2" />}
                <span className="flex w-full items-center gap-2 text-xs font-semibold text-foreground">
                  <span className="min-w-0 flex-1">{template.title}</span>
                  <ArrowRight size={13} aria-hidden="true" className="shrink-0 text-primary transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" />
                </span>
                <span className="mt-1 text-[11px] leading-4 text-secondary max-sm:line-clamp-2">{template.text}</span>
              </span>
            </button>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
