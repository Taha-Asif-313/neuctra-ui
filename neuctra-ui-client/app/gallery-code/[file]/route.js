import gallery from "@/lib/gallery/items";
import { readSource } from "@/lib/gallery/source";

// Static JSON per item, fetched when someone opens the Code tab, so the
// source of a large template does not weigh down the page itself.
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => gallery.items.map(({ id }) => ({ file: `${id}.json` }));

export async function GET(_request, { params }) {
  const id = (await params).file.replace(/\.json$/, "");
  return Response.json(readSource(gallery.items.find((item) => item.id === id).src));
}
