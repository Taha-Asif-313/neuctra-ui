import { Hono } from "hono";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { createServer } from "@neuctra/ui-mcp";
import registry from "@neuctra/ui-mcp/data/components.json";
import theme from "@neuctra/ui-mcp/data/theme.json";
import aiDesignRules from "@neuctra/ui-mcp/data/design-rules.json";
import seoGuide from "@neuctra/ui-mcp/data/seo-guide.json";
import layouts from "@neuctra/ui-mcp/data/layouts.json";
import variants from "@neuctra/ui-mcp/data/variants.json";
import landingDesign from "@neuctra/ui-mcp/data/landing-design.json";
import landingPatterns from "@neuctra/ui-mcp/data/landing-patterns.json";
import sections from "@neuctra/ui-mcp/data/sections.json";

const app = new Hono();

app.get("/", (c) =>
  c.text("neuctra-ui MCP server. Point your MCP client at POST /mcp."),
);

// Stateless: every call to createServer()+transport pairs a fresh server
// instance with a fresh transport for exactly one request. This server has
// no per-session state (every tool just reads the same static data), and
// the transport itself enforces this — a stateless transport throws if
// reused across more than one request, by design of the Streamable HTTP spec.
app.all("/mcp", async (c) => {
  const server = createServer({
    registry,
    theme,
    aiDesignRules,
    seoGuide,
    layouts,
    variants,
    landingDesign,
    landingPatterns,
    sections,
  });
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
  });
  await server.connect(transport);
  return transport.handleRequest(c.req.raw);
});

export default app;
