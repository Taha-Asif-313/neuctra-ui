import GalleryIndex from "@/components/gallery/GalleryIndex";
import { buildMetadata } from "@/lib/seo/buildMetadata";

export const metadata = buildMetadata({
  title: "Blocks - React page sections built with Neuctra UI",
  description: "Copy-ready React sections: headers, footers, heroes, pricing, features, FAQ, shop and sign-in. Every block has a live responsive preview and its code.",
  path: "/blocks",
});

export default function Page() {
  return (
    <>
      <header className="max-w-3xl pb-10">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">Sections that already work</h1>
        <p className="mt-4 text-lg leading-8 text-secondary">Headers, heroes, pricing, footers. Open one, resize it, switch the theme, then copy the code.</p>
      </header>
      <GalleryIndex area="blocks" />
    </>
  );
}
