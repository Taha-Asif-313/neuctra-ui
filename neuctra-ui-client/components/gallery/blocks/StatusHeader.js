"use client";

import { useState } from "react";
import { Button, Drawer, IconButton } from "@neuctra/ui";
import { Menu, X } from "lucide-react";

const LINKS = [["Try it", "#try"], ["What it checks", "#checks"], ["Status page", "#status"], ["Services", "#services"], ["Pricing", "#pricing"], ["Questions", "#questions"]];

export default function StatusHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 bg-background p-3">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 rounded-full bg-muted pl-6 pr-2 text-foreground">
        <a href="#top" className="flex items-center gap-2.5 rounded-lg text-lg font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"><span aria-hidden="true" className="grid size-6 place-items-center rounded-full bg-primary"><span className="size-2 rounded-full bg-primary-foreground" /></span><span>Pingdeck</span></a>
        <nav aria-label="Main" className="hidden items-center text-sm font-semibold lg:flex">
          {LINKS.map(([label, href]) => <a key={href} href={href} className="rounded-full px-4 py-2 transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-primary">{label}</a>)}
        </nav>
        <div className="flex items-center gap-1">
          <IconButton size="md" variant="ghost" className="rounded-full lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)} icon={<Menu size={20} aria-hidden="true" />} />
          <Button size="md" className="rounded-full">Start free</Button>
        </div>
      </div>
      <Drawer isOpen={open} onClose={() => setOpen(false)} ariaLabel="Site menu" panelClassName="bg-background text-foreground">
        <nav aria-label="Phone" className="flex flex-col gap-1 p-5 text-xl font-bold">
          <IconButton size="md" variant="ghost" className="self-end rounded-full" aria-label="Close menu" onClick={() => setOpen(false)} icon={<X size={20} aria-hidden="true" />} />
          {LINKS.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)} className="rounded-2xl px-4 py-3 hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary">{label}</a>)}
        </nav>
      </Drawer>
    </header>
  );
}
