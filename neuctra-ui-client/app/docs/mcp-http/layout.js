import JsonLd from "@/components/JsonLd";
import { buildMetadata } from "@/lib/seo/buildMetadata";
import { breadcrumbSchema } from "@/lib/seo/schemas/breadcrumbSchema";
import { techArticleSchema } from "@/lib/seo/schemas/techArticleSchema";

const title = "Connect the Neuctra UI MCP";
const description = "Connect Claude Code, Cursor and other AI coding tools to the hosted Neuctra UI MCP with one address and a free API key.";
export const metadata = buildMetadata({ title, description, keywords: "Neuctra UI remote MCP, hosted MCP server, Claude Code MCP, Cursor MCP", path: "/docs/mcp-http" });
export default function Layout({ children }) { return <><JsonLd data={[breadcrumbSchema([{label:"Home",path:"/"},{label:"Docs",path:"/docs"},{label:"Connect the MCP",path:"/docs/mcp-http"}]),techArticleSchema({name:title,description,path:"/docs/mcp-http"})]}/>{children}</>; }
