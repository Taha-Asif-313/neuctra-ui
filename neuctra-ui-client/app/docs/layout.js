import DocsChrome from "@/components/docs/DocsChrome";
import { DocsBreadcrumb, DocsPager } from "@/components/docs/DocsPageNav";
import DocsToc from "@/components/docs/DocsToc";
import { componentIds } from "@/lib/connect";

// Persistent shell for every /docs/* route. Individual component/guide pages
// nest their own layout.js (metadata + JsonLd) inside this one.
export default function DocsLayout({ children }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <DocsChrome />

      {/* Header is fixed at 3.5rem; the sidebar is fixed at 16rem from lg up. */}
      <div className="pt-14 lg:pl-64">
        <div className="mx-auto flex max-w-[88rem] gap-10 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          <main id="docs-content" tabIndex={-1} className="min-w-0 flex-1 outline-none">
            <DocsBreadcrumb connectIds={componentIds} />
            {children}
            <DocsPager />
          </main>
          <aside className="hidden w-56 shrink-0 xl:block">
            <DocsToc />
          </aside>
        </div>
      </div>
    </div>
  );
}
