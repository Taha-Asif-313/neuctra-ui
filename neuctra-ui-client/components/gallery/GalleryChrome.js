"use client";

import { usePathname } from "next/navigation";
import DocsChrome from "@/components/docs/DocsChrome";
import gallery from "@/lib/gallery/items";

const toSections = (area) =>
  gallery.groupsOf(area).map((title) => ({
    title,
    links: gallery.inArea(area).filter((item) => item.group === title).map((item) => ({ label: item.title, href: gallery.hrefOf(item), tag: item.tag })),
  }));
const BROWSE = { title: "Browse", links: Object.values(gallery.AREAS).map(({ title, href }) => ({ label: `All ${title.toLowerCase()}`, href })) };
const SECTIONS = Object.fromEntries(Object.keys(gallery.AREAS).map((area) => [area, [BROWSE, ...toSections(area)]]));
// Search covers both areas, whichever one is open.
const SEARCH = Object.entries(gallery.AREAS).map(([area, { title }]) => ({ title, links: toSections(area).flatMap((section) => section.links) }));

/** The docs header and sidebar, filled with the gallery area that is open. */
export default function GalleryChrome() {
  const area = usePathname().split("/")[1];
  return <DocsChrome sections={SECTIONS[area]} searchSections={SEARCH} label={gallery.AREAS[area].title} noun="gallery" allOpen />;
}
