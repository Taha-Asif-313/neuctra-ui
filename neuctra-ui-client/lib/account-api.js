// The Neuctra UI server (neuctra-ui-server): accounts, API keys, plans and the hosted MCP.
export const API_URL = (process.env.NEXT_PUBLIC_NEUCTRA_API_URL || "https://server.ui.neuctra.com").replace(/\/$/, "");
export const MCP_URL = `${API_URL}/mcp`;

/** JSON call with the session cookie. Throws an Error with .status and .code on failure. */
export async function api(path, { method = "GET", body } = {}) {
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      credentials: "include",
      // The server refuses state changes without this header (CSRF guard).
      headers: { "content-type": "application/json", "x-neuctra-client": "1" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw Object.assign(new Error("Could not reach the Neuctra UI server. Check your connection and try again."), { status: 0 });
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error?.message || "Something went wrong."), { status: res.status, code: data.error?.code, retryAfter: data.error?.retryAfter });
  return data;
}
