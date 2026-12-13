import docsNav from "@/lib/docsNav";

export const { sidebarSections } = docsNav;

// Reading order for previous/next: every sidebar link that is a docs page.
const ORDER = sidebarSections.flatMap((section) =>
  section.links
    .filter((link) => link.href.startsWith("/docs"))
    .map((link) => ({ ...link, section: section.title })),
);

const normalize = (pathname = "") => (pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname);

/** The sidebar entry for a path, with its section and neighbours in reading order. */
export function findDocsPage(pathname) {
  const path = normalize(pathname);
  const index = ORDER.findIndex((page) => page.href === path);
  if (index === -1) return null;
  return { ...ORDER[index], prev: ORDER[index - 1] ?? null, next: ORDER[index + 1] ?? null };
}

export const isCurrent = (pathname, href) => normalize(pathname) === href;
