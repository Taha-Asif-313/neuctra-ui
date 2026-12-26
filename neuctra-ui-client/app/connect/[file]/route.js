import { connectIds, connectPage } from "@/lib/connect";

// One static Markdown file per block and component: what a "Connect to AI" link opens.
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => connectIds.map((id) => ({ file: `${id}.md` }));

export async function GET(_request, { params }) {
  const id = (await params).file.replace(/\.md$/, "");
  return new Response(connectPage(id), { headers: { "content-type": "text/markdown; charset=utf-8" } });
}
