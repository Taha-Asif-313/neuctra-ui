// Self-check for the section library: node scripts/check-sections.mjs
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createServer } from "../src/server.mjs";

// The bundle must be current, or the tool serves stale code.
execFileSync("node", [fileURLToPath(new URL("./sync-sections.mjs", import.meta.url))], { stdio: "inherit" });

const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
await createServer().connect(serverSide);
const client = new Client({ name: "check", version: "0" });
await client.connect(clientSide);
const call = async (args) => JSON.parse((await client.callTool({ name: "neuctra-ui-sections", arguments: args })).content[0].text);

const all = await call({ action: "list" });
assert.ok(all.sections.some((s) => s.source === "section"), "lists pre-built sections");
assert.ok(all.sections.some((s) => s.source === "landing-signature"), "lists landing signatures too");

const login = await call({ action: "list", query: "login page" });
assert.equal(login.sections[0].id, "authix-sign-in-split", "query ranks the best match first");
assert.ok((await call({ action: "list", backend: "finance" })).sections.every((s) => s.backend === "finance"));

const got = await call({ action: "get", ids: ["authix-app-header", "bento-grid"] });
assert.ok(got.install.includes("@neuctra/authix-react"));
assert.ok(got.sections.find((s) => s.id === "authix-app-header").files["AppHeader.jsx"], "free sections return code");
assert.ok(got.landingSignatures.signatures[0].code, "signature ids return their code");

// Pro code must never be in the public data: listed, but locked.
const pro = all.sections.filter((s) => s.tier === "pro");
if (pro.length) {
  const lockedGet = await call({ action: "get", ids: [pro[0].id] });
  assert.equal(lockedGet.sections.length, 0, "pro sections return no code from the public package");
  assert.equal(lockedGet.locked[0].id, pro[0].id);
}
assert.ok((await call({ action: "get", ids: ["nope"] })).error);

await client.close();
console.log("sections: all checks passed");
