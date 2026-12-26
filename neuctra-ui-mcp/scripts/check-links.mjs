// Self-check for open-neuctra-ui-link: node scripts/check-links.mjs
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createServer } from "../src/server.mjs";
import { linkId } from "../src/tools/open-neuctra-ui-link/index.mjs";

for (const link of ["https://ui.neuctra.com/connect/hero-booking.md", "ui.neuctra.com/blocks/hero-booking/", "https://ui.neuctra.com/blocks/hero-booking?x=1#code", " hero-booking "]) {
  assert.equal(linkId(link), "hero-booking", link);
}
for (const link of ["https://evil.example/connect/hero-booking.md", "https://ui.neuctra.com.evil.example/connect/a.md", "https://ui.neuctra.com/connect/../dashboard", "https://ui.neuctra.com/pricing", ""]) {
  assert.equal(linkId(link), null, link);
}

const asked = [];
globalThis.fetch = async (url) => {
  asked.push(String(url));
  return String(url).endsWith("/button.md") ? new Response("# Button") : new Response("", { status: 404 });
};
const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
await createServer().connect(serverSide);
const client = new Client({ name: "check", version: "0" });
await client.connect(clientSide);
const open = (link) => client.callTool({ name: "open-neuctra-ui-link", arguments: { link } });

assert.equal((await open("https://ui.neuctra.com/docs/button")).content[0].text, "# Button");
assert.equal(asked[0], "https://ui.neuctra.com/connect/button.md");
assert.ok((await open("nope")).isError, "unknown id is an error");
assert.ok((await open("https://evil.example/x")).isError);
assert.match((await open("https://ui.neuctra.com/studio#abc")).content[0].text, /private/);
assert.equal(asked.length, 2, "other sites are never fetched");

await client.close();
console.log("links: all checks passed");
