// How to connect the hosted MCP, for every docs page. The dashboard fills in a real key (components/account/ApiKeys.js).
export const MCP_ADDRESS = "https://server.ui.neuctra.com/mcp";
export const MCP_CLAUDE = `claude mcp add --scope user --transport http neuctra-ui ${MCP_ADDRESS} --header "Authorization: Bearer YOUR_API_KEY"`;
export const MCP_JSON = JSON.stringify({ mcpServers: { "neuctra-ui": { url: MCP_ADDRESS, headers: { Authorization: "Bearer YOUR_API_KEY" } } } }, null, 2);
