import fs from "node:fs";
import { registerStudioProjectTool } from "./studio-mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createServer } from "../mcp/src/server.mjs";
// Static JSON imports (not disk reads by path) so serverless bundlers include the data.
import registry from "../mcp/data/components.json" with { type: "json" };
import theme from "../mcp/data/theme.json" with { type: "json" };
import aiDesignRules from "../mcp/data/design-rules.json" with { type: "json" };
import seoGuide from "../mcp/data/seo-guide.json" with { type: "json" };
import layouts from "../mcp/data/layouts.json" with { type: "json" };
import variants from "../mcp/data/variants.json" with { type: "json" };
import landingDesign from "../mcp/data/landing-design.json" with { type: "json" };
import landingPatterns from "../mcp/data/landing-patterns.json" with { type: "json" };
import sections from "../mcp/data/sections.json" with { type: "json" };

const baseData = { registry, theme, aiDesignRules, seoGuide, layouts, variants, landingDesign, landingPatterns, sections };

// Pro section code, written by npm run sync-sections. It is git-ignored in the
// public repo, so a deploy without it still runs: Pro sections then stay locked.
const proFile = new URL("../data/sections-pro.json", import.meta.url);
const proFiles = fs.existsSync(proFile) ? JSON.parse(fs.readFileSync(proFile, "utf8")).files : {};

const proData = {
  ...baseData,
  sections: { ...sections, sections: sections.sections.map((section) => (proFiles[section.id] ? { ...section, files: proFiles[section.id] } : section)) },
};

const rpcError = (res, status, code, message) => res.status(status).json({ jsonrpc: "2.0", error: { code, message }, id: null });
const isToolCall = (body) => (Array.isArray(body) ? body : [body]).some((message) => message?.method === "tools/call");

export function mcpHandler(accounts, config, authix) {
  return async (req, res) => {
    // Stateless Streamable HTTP: one server and transport per request, so it runs on serverless.
    if (req.method !== "POST") return rpcError(res, 405, -32000, "Method not allowed. This MCP server is stateless: POST JSON-RPC to /mcp.");

    const key = req.get("authorization")?.replace(/^Bearer\s+/i, "") || req.get("x-api-key");
    const account = key ? await accounts.resolveKey(key) : null;
    if (!account) return rpcError(res, 401, -32001, `A Neuctra UI API key is required. Create one free at ${config.accountUrl} and send it as "Authorization: Bearer <key>".`);

    // Only tool calls count: initialize and tools/list are free.
    if (isToolCall(req.body) && !(await accounts.useCall(account.userId, account.plan.monthlyCalls))) {
      return rpcError(res, 429, -32002, `Monthly limit of ${account.plan.monthlyCalls} tool calls reached on the ${account.plan.name} plan. Upgrade at ${config.accountUrl}.`);
    }

    const server = createServer(account.plan.proSections ? proData : baseData);
    // Studio is no longer offered, so assistants are not told about it. studioTool: true brings it back.
    if (config.studioTool) registerStudioProjectTool(server, { authix, userId: account.userId });
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    res.on("close", () => {
      transport.close();
      server.close();
    });
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  };
}
