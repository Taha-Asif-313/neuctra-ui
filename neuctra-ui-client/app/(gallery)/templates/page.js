import GalleryIndex from "@/components/gallery/GalleryIndex";
import { buildMetadata } from "@/lib/seo/buildMetadata";

export const metadata = buildMetadata({
  title: "Website, web app and mobile app templates - Neuctra UI",
  description: "React websites, dashboards, web apps and mobile apps built with Neuctra UI, from a restaurant to a money app. Preview each on desktop, tablet and phone.",
  path: "/templates",
});

export default function Page() {
  return (
    <>
      <header className="max-w-3xl pb-10">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">Websites, web apps and mobile apps, ready to rename</h1>
        <p className="mt-4 text-lg leading-8 text-secondary">Each one is designed for one kind of business. Point at a card to scroll through it, or open it to try every size.</p>
      </header>
      <GalleryIndex area="templates" />
    </>
  );
}
