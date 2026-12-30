import { buildPage, pageItems } from "@/lib/studio/pages";

// One static file per gallery template, loaded when someone opens it in Studio.
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => pageItems.map(({ id }) => ({ file: `${id}.json` }));

export async function GET(_request, { params }) {
  const id = (await params).file.replace(/\.json$/, "");
  return Response.json(buildPage(pageItems.find((item) => item.id === id)));
}
