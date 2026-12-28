import Preview from "@/components/gallery/previews";
import gallery from "@/lib/gallery/items";

// The page inside every preview frame. A separate document gives each item its own
// viewport, so its breakpoints answer to the frame and not to the visitor's window.
export const dynamicParams = false;
export const generateStaticParams = () => gallery.items.map(({ id }) => ({ id }));

export async function generateMetadata({ params }) {
  const { id } = await params;
  const item = gallery.items.find((entry) => entry.id === id);
  return { title: `${item.title} preview`, description: item.description, robots: { index: false, follow: false } };
}

export default async function PreviewPage({ params }) {
  const { id } = await params;
  const item = gallery.items.find((entry) => entry.id === id);
  return <Preview id={id} motion={item.motion && !item.ownPause} />;
}
