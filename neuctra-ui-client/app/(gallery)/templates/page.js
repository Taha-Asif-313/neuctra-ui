import GalleryIndex from "@/components/gallery/GalleryIndex";
import { buildMetadata } from "@/lib/seo/buildMetadata";

export const metadata = buildMetadata({
  title: "Website and dashboard templates - Neuctra UI",
  description: "Eleven React websites and ten dashboards built with Neuctra UI, from a restaurant to a CRM. Preview each on desktop, tablet and phone.",
  path: "/templates",
});

export default function Page() {
  return (
    <>
      <header className="max-w-3xl pb-10">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">Websites and dashboards, ready to rename</h1>
        <p className="mt-4 text-lg leading-8 text-secondary">Eleven sites and ten dashboards, each designed for one kind of business. Point at a card to scroll through it, or open it to try every size.</p>
      </header>
      <GalleryIndex area="templates" />
    </>
  );
}
