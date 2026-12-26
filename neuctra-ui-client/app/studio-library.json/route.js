import { buildLibrary } from "@/lib/studio/library";

// One static file with every block, page and component the Studio builder can add.
export const dynamic = "force-static";
export const GET = () => Response.json(buildLibrary());
