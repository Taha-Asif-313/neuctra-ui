import JsonLd from "@/components/JsonLd";
import { buildMetadata } from "@/lib/seo/buildMetadata";
import { breadcrumbSchema } from "@/lib/seo/schemas/breadcrumbSchema";
import { techArticleSchema } from "@/lib/seo/schemas/techArticleSchema";
import { faqSchema } from "@/lib/seo/schemas/faqSchema";
import { mcpFaq } from "./faq";

const TITLE = "Neuctra UI MCP - Connect AI to Neuctra UI";
const DESCRIPTION =
  "Connect AI coding assistants to Neuctra UI MCP: set up projects, answer design questions, plan animated responsive pages with Aceternity UI and React Bits effects, look up real component props, and validate generated code.";

export const metadata = buildMetadata({
  title: TITLE,
  description: DESCRIPTION,
  keywords:
    "Neuctra UI MCP, Neuctra MCP, AI design agent, Aceternity UI, React Bits, remote MCP, MCP server, Model Context Protocol, AI coding assistant, Claude Code, Cursor, Antigravity, React UI, Neuctra UI",
  path: "/docs/mcp",
});


export default function McpLayout({ children }) {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { label: "Home", path: "/" },
            { label: "Docs", path: "/docs" },
            { label: "Neuctra UI MCP", path: "/docs/mcp" },
          ]),
          techArticleSchema({
            name: "Neuctra UI MCP",
            description: DESCRIPTION,
            path: "/docs/mcp",
          }),
          faqSchema(mcpFaq),
        ]}
      />
      {children}
    </>
  );
}
