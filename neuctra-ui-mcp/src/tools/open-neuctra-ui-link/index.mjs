import { z } from "zod";

export const SITE = "https://ui.neuctra.com";

/** "hero-booking" from a Connect link, a block or docs page address, or the id itself. Null for anything else. */
export function linkId(link) {
  const match = String(link).trim().match(/^(?:(?:https?:\/\/)?ui\.neuctra\.com\/(?:connect|blocks|templates|layouts|docs)\/)?([a-z0-9-]+)(?:\.md)?\/?(?:[?#].*)?$/i);
  return match ? match[1].toLowerCase() : null;
}

// Read from the site on every call, so an updated block needs no new MCP release.
// Only the id is taken from the link: the address is always Neuctra UI's own.
export async function openLink(link) {
  if (/ui\.neuctra\.com\/studio/i.test(link)) return { error: `Studio projects are private. Open this link with the open-neuctra-studio-project tool. If you do not have that tool, the user must connect the MCP address and API key from ${SITE}/dashboard/keys.` };
  const id = linkId(link);
  if (!id) return { error: `Not a Neuctra UI link. Copy one from "Connect to AI" on a block or component page, e.g. ${SITE}/connect/hero-booking.md.` };
  try {
    const response = await fetch(`${SITE}/connect/${id}.md`, { signal: AbortSignal.timeout(15_000) });
    if (response.status === 404) return { error: `Neuctra UI has no block or component "${id}". Browse them at ${SITE}/blocks and ${SITE}/docs.` };
    if (!response.ok) return { error: `ui.neuctra.com answered ${response.status}. Try again in a moment.` };
    return { text: await response.text() };
  } catch {
    return { error: "Could not reach ui.neuctra.com. Check the connection and try again." };
  }
}

export function registerOpenNeuctraUiLinkTool(server) {
  server.registerTool(
    "open-neuctra-ui-link",
    {
      title: "Open a Neuctra UI link",
      description:
        "Get the current code of one Neuctra UI block, template, layout or component from its link. Call this whenever the user pastes a ui.neuctra.com link (connect, blocks, templates, layouts or docs). Returns Markdown: setup steps, packages, and every file's code for a block, or the import, props and example for a component.",
      inputSchema: { link: z.string().describe("The pasted link, e.g. https://ui.neuctra.com/connect/hero-booking.md, or just its id.") },
      annotations: { readOnlyHint: true },
    },
    async ({ link }) => {
      const { text, error } = await openLink(link);
      return error ? { content: [{ type: "text", text: error }], isError: true } : { content: [{ type: "text", text }] };
    },
  );
}
