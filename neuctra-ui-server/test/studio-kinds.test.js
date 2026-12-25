import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeApp, normalizeArch } from "../src/studio-kinds.js";
import { createStudioAI, kindOf, normalizeAny } from "../src/studio.js";

test("normalizeApp keeps only known blocks, unique screens and five tabs", () => {
  const spec = normalizeApp({
    style: { accent: "neon", theme: "sepia" },
    screens: [
      ...["Home", "Search", "Saved", "Cart", "Profile", "Settings"].map((title) => ({ title, tab: true, icon: "Nope", blocks: [{ type: "header", title }, { type: "script", body: "x" }, { type: "list", items: [{ title: "A" }, { subtitle: "no title" }] }] })),
      { title: "Home" },
    ],
  });
  assert.equal(spec.kind, "app");
  assert.equal(spec.style.accent, "violet", "unknown accent falls back");
  assert.equal(spec.style.theme, "light");
  assert.equal(spec.screens.length, 6, "duplicate screen ids are dropped");
  assert.equal(spec.screens.filter((screen) => screen.tab).length, 5, "a phone tab bar holds five");
  assert.equal(spec.screens[0].icon, "Sparkles");
  assert.deepEqual(spec.screens[0].blocks.map((block) => block.type), ["header", "list"], "unknown block types are dropped");
  assert.equal(spec.screens[0].blocks[1].items.length, 1, "items without titles are dropped");
  assert.equal(normalizeApp(null).screens.length, 1, "an empty plan still has a screen");
});

test("normalizeArch drops edges to unknown nodes, self loops and duplicates", () => {
  const spec = normalizeArch({
    nodes: [{ label: "Web App", type: "client" }, { id: "api", label: "API", type: "service" }, { id: "api", label: "Dup" }, { id: "db", label: "Postgres", type: "nonsense" }],
    edges: [{ from: "web-app", to: "api" }, { from: "web-app", to: "api" }, { from: "api", to: "api" }, { from: "api", to: "ghost" }, { from: "api", to: "db", kind: "magic" }],
  });
  assert.deepEqual(spec.nodes.map((node) => node.id), ["web-app", "api", "db"]);
  assert.equal(spec.nodes[0].layer, "clients", "layer follows the node type");
  assert.equal(spec.nodes[2].type, "service", "unknown type falls back");
  assert.deepEqual(spec.edges.map((edge) => `${edge.from}>${edge.to}:${edge.kind}`), ["web-app>api:sync", "api>db:sync"]);
});

test("kinds: old specs are sites, and edits keep the kind", async () => {
  assert.equal(kindOf({ hero: {} }), "site");
  assert.equal(normalizeAny({ kind: "architecture" }).kind, "architecture");
  const reply = (plan) => async () => new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(plan) } }] }), { status: 200 });
  // The model answers with a website plan, but the app stays an app with the user's name.
  const ai = createStudioAI({ apiKey: "k", model: "m", tokensPerMinute: 1e6, fetchImpl: reply({ kind: "site", app: { name: "Invented" }, hero: { headline: "x" } }) });
  const app = await ai.generate({ name: "PawPlan", offer: "Dog walking bookings" }, "app");
  assert.equal(app.kind, "app");
  assert.equal(app.app.name, "PawPlan");
  assert.equal((await ai.edit(app, "make it dark")).kind, "app");
});
