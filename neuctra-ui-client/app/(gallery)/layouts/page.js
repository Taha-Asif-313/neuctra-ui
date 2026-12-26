import GalleryIndex from "@/components/gallery/GalleryIndex";
import { buildMetadata } from "@/lib/seo/buildMetadata";

export const metadata = buildMetadata({
  title: "Dashboard, app and website layouts - Neuctra UI",
  description: "React layouts built with Neuctra UI: dashboards, app screens, website pages and section grids, with live responsive previews and code.",
  path: "/layouts",
});

export default function Page() {
  return (
    <>
      <header className="max-w-3xl pb-10">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">Start from the plan</h1>
        <p className="mt-4 text-lg leading-8 text-secondary">Dashboards, apps, pages and section grids. Each card shows the plan first, then the screen built from it.</p>
      </header>
      <GalleryIndex area="layouts" />
    </>
  );
}
