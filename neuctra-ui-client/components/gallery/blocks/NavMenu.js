"use client";

import { useState } from "react";
import { Button, IconButton } from "@neuctra/ui";
import { BarChart3, ChevronDown, FileText, Menu, Users, X } from "lucide-react";

const PRODUCT = [
  { icon: BarChart3, title: "Reports", text: "Answers your board will ask for" },
  { icon: Users, title: "Teams", text: "Roles, seats and approvals" },
  { icon: FileText, title: "Documents", text: "Templates that fill themselves" },
];
const LINKS = ["Customers", "Pricing", "Help"];
const link = "rounded-md px-3 py-2 text-sm font-medium text-secondary transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary";

export default function NavMenu({ defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const [mobile, setMobile] = useState(false);

  return (
    <div className="bg-background" onKeyDown={(event) => event.key === "Escape" && (setOpen(false), setMobile(false))}>
      <header className="relative z-40 border-b border-border">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5">
          <a href="#top" className="text-lg font-bold tracking-tight text-foreground">Ledgerly</a>
          <nav aria-label="Main" className="hidden items-center md:flex">
            <button type="button" aria-expanded={open} aria-controls="product-menu" onClick={() => setOpen(!open)} className={`${link} flex items-center gap-1`}>
              Product <ChevronDown size={14} aria-hidden="true" className={`transition-transform ${open ? "rotate-180" : ""}`} />
            </button>
            {LINKS.map((label) => <a key={label} href={`#${label.toLowerCase()}`} className={link}>{label}</a>)}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="ghost" className="hidden sm:inline-flex">Sign in</Button>
            <Button>Start free</Button>
            <IconButton icon={mobile ? <X size={18} /> : <Menu size={18} />} aria-label={mobile ? "Close menu" : "Open menu"} aria-expanded={mobile} variant="ghost" onClick={() => setMobile(!mobile)} className="md:hidden" />
          </div>
        </div>
        <div id="product-menu" hidden={!open} className="absolute inset-x-0 top-full hidden border-b border-border bg-background md:block md:[&[hidden]]:hidden">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-8 md:grid-cols-[2fr_1fr]">
            <ul className="grid gap-2 lg:grid-cols-3">
              {PRODUCT.map(({ icon: Icon, title, text }) => (
                <li key={title}>
                  <a href={`#${title.toLowerCase()}`} className="block rounded-lg p-4 transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary">
                    <Icon size={18} aria-hidden="true" className="text-primary" />
                    <span className="mt-3 block font-medium text-foreground">{title}</span>
                    <span className="mt-1 block text-sm leading-6 text-secondary">{text}</span>
                  </a>
                </li>
              ))}
            </ul>
            <a href="#new" className="relative isolate flex min-h-44 flex-col justify-end overflow-hidden rounded-lg p-5 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
              <img src="/gallery/photos/desk.webp" alt="" width={1200} height={800} loading="lazy" className="absolute inset-0 -z-20 size-full object-cover" />
              <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 to-black/20" />
              <span className="text-sm">New</span>
              <span className="mt-1 text-lg font-semibold leading-snug">Close the month in a day, not a week</span>
            </a>
          </div>
        </div>
        {mobile && (
          <nav aria-label="Mobile" className="border-t border-border p-3 md:hidden">
            {[...PRODUCT.map((item) => item.title), ...LINKS].map((label) => <a key={label} href={`#${label.toLowerCase()}`} className="flex min-h-11 items-center rounded-md px-3 text-foreground hover:bg-muted">{label}</a>)}
          </nav>
        )}
      </header>
    </div>
  );
}
