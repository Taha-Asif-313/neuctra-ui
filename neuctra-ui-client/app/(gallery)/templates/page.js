import GalleryIndex from "@/components/gallery/GalleryIndex";
import { buildMetadata } from "@/lib/seo/buildMetadata";

export const metadata = buildMetadata({
  title: "Website templates - Neuctra UI",
  description: "Six complete React websites built with Neuctra UI: restaurant, SaaS, clinic, studio, shop and conference. Preview each on desktop, tablet and phone.",
  path: "/templates",
});

export default function Page() {
  return (
    <>
      <header className="max-w-3xl pb-10">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">Whole websites, ready to rename</h1>
        <p className="mt-4 text-lg leading-8 text-secondary">Six sites, each designed for one kind of business. Point at a card to scroll through it, or open it to try every size.</p>
      </header>
      <GalleryIndex area="templates" />
    </>
  );
}
