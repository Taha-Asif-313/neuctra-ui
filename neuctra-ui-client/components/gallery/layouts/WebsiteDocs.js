"use client";

import { Breadcrumb, Callout, CodeBlock, Input, Sidebar, TableOfContents } from "@neuctra/ui";
import { useState } from "react";
import { Search } from "lucide-react";

const NAV = [{ title: "Start", items: [{ id: "install", label: "Install" }, { id: "first", label: "First request" }] }, { title: "Guides", items: [{ id: "errors", label: "Errors" }, { id: "limits", label: "Limits" }, { id: "hooks", label: "Webhooks" }] }];
const HEADINGS = [{ id: "add", text: "Add the package", level: 2 }, { id: "key", text: "Set your key", level: 2 }, { id: "check", text: "Check it works", level: 2 }];

export default function WebsiteDocs() {
  const [page, setPage] = useState("install");
  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-6 border-b border-border bg-background px-5"><span className="font-bold text-foreground">Shipkit docs</span><Input type="search" size="sm" aria-label="Search the docs" placeholder="Search" prefixIcon={Search} wrapperClassName="ml-auto w-40 sm:w-64" /></header>
      <div className="mx-auto grid max-w-7xl md:grid-cols-[15rem_1fr] xl:grid-cols-[15rem_1fr_14rem]">
        <Sidebar sections={NAV} activeId={page} onSelect={setPage} ariaLabel="Documentation" className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-full md:flex" />
        <main className="min-w-0 px-5 py-10 sm:px-10">
          <Breadcrumb size="sm" items={[{ label: "Start" }, { label: "Install" }]} />
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-foreground">Install</h1>
          <p className="mt-4 max-w-prose text-lg leading-8 text-secondary">Two minutes, one package and one key.</p>
          <section aria-labelledby="add" className="mt-12"><h2 id="add" className="scroll-mt-24 text-2xl font-semibold text-foreground">Add the package</h2><div className="mt-4"><CodeBlock language="bash" code="npm install shipkit" /></div></section>
          <section aria-labelledby="key" className="mt-12"><h2 id="key" className="scroll-mt-24 text-2xl font-semibold text-foreground">Set your key</h2><p className="mb-4 mt-3 max-w-prose leading-7 text-secondary">Put it in the environment, not in your code.</p><Callout type="warning" title="Keep it on the server">A key in the browser can be read by anyone.</Callout></section>
          <section aria-labelledby="check" className="mt-12 pb-40"><h2 id="check" className="scroll-mt-24 text-2xl font-semibold text-foreground">Check it works</h2><div className="mt-4"><CodeBlock language="js" filename="check.js" code={'import { ping } from "shipkit";\n\nconsole.log(await ping());'} /></div></section>
        </main>
        <aside className="hidden py-10 pr-5 xl:block"><TableOfContents headings={HEADINGS} offsetTop={90} /></aside>
      </div>
    </div>
  );
}
