"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Breadcrumb } from "@neuctra/ui";
import ConnectButton from "@/components/ConnectButton";
import { findDocsPage } from "@/lib/docs-pages";

/** Docs / Section / Page above the article, with the AI link on component pages. */
export function DocsBreadcrumb({ connectIds }) {
  const pathname = usePathname();
  const page = findDocsPage(pathname);
  const router = useRouter();
  if (!page) return null;
  const id = pathname.replace(/\/$/, "").split("/").pop();
  const go = (href) => (event) => {
    event.preventDefault();
    router.push(href);
  };
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <Breadcrumb
        size="sm"
        items={[
          { label: "Docs", href: "/docs", onClick: go("/docs") },
          { label: page.section },
          { label: page.label },
        ]}
      />
      {connectIds.includes(id) && <ConnectButton key={id} id={id} />}
    </div>
  );
}

/** Previous and next pages in sidebar order, below the article. */
export function DocsPager() {
  const page = findDocsPage(usePathname());
  if (!page || (!page.prev && !page.next)) return null;
  const card =
    "group flex min-w-0 flex-1 flex-col gap-1 rounded-xl border border-border p-4 transition-colors hover:border-primary/60 hover:bg-card";
  return (
    <nav aria-label="Previous and next page" className="mt-16 flex flex-col gap-3 border-t border-border pt-8 sm:flex-row">
      {page.prev ? (
        <Link href={page.prev.href} className={card}>
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ArrowLeft size={13} aria-hidden="true" /> Previous
          </span>
          <span className="truncate font-medium text-foreground group-hover:text-primary">{page.prev.label}</span>
        </Link>
      ) : (
        <span className="hidden flex-1 sm:block" />
      )}
      {page.next && (
        <Link href={page.next.href} className={`${card} sm:items-end sm:text-right`}>
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            Next <ArrowRight size={13} aria-hidden="true" />
          </span>
          <span className="truncate font-medium text-foreground group-hover:text-primary">{page.next.label}</span>
        </Link>
      )}
    </nav>
  );
}
