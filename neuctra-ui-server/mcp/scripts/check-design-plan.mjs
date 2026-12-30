// Self-check for neuctra-ui-design-plan and the section code of neuctra-ui-design: node scripts/check-design-plan.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createServer } from "../src/server.mjs";
import { loadDataFromDisk } from "../src/load-data.mjs";

const local = (file) => fileURLToPath(new URL(file, import.meta.url));

// The bundles must be current, or the tools serve stale data.
execFileSync("node", [local("./sync-sections.mjs")], { stdio: "inherit" });
const siteCatalog = local("../../../neuctra-ui-client/public/ai-catalog.json");
const catalog = JSON.parse(fs.readFileSync(local("../data/ai-catalog.json"), "utf8"));
if (fs.existsSync(siteCatalog)) assert.deepEqual(catalog, JSON.parse(fs.readFileSync(siteCatalog, "utf8")), "data/ai-catalog.json is old: npm run sync-catalog");

// Stands in for ui.neuctra.com, whose catalogue has one item the bundled copy does not know yet.
const fresh = { id: "brand-new-hero", type: "block", category: "Hero", whenUse: "Just added on the site." };
globalThis.fetch = async (url) => {
  if (String(url).endsWith("/ai-catalog.json")) return Response.json([...catalog, fresh]);
  const id = String(url).match(/\/connect\/(.+)\.md$/)[1];
  if (id === "nope") return new Response("", { status: 404 });
  return id === "faq-rows" ? new Response("", { status: 503 }) : new Response(`# ${id} ${"x".repeat(id === "restaurant" ? 59_000 : 5_000)}`);
};

const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
await createServer().connect(serverSide);
const client = new Client({ name: "check", version: "0" });
await client.connect(clientSide);
const raw = (name, args) => client.callTool({ name, arguments: args });
const call = async (name, args) => JSON.parse((await raw(name, args)).content[0].text);

const names = (await client.listTools()).tools.map(({ name }) => name);
assert.ok(names.includes("neuctra-ui-design-plan") && !names.includes("neuctra-ui-sections"));

const request = "A website for a neighbourhood bakery that takes orders";
assert.equal((await call("neuctra-ui-design-plan", { request })).status, "needs-user-input", "questions come first");
const plan = await call("neuctra-ui-design-plan", { request, skipQuestions: true });
const listed = Object.values(plan.catalogue).flatMap((categories) => Object.values(categories).flatMap(Object.keys));
assert.ok(catalog.every(({ id }) => listed.includes(id)), "the whole catalogue is in the plan");
assert.match(plan.catalogue.block.Headers["centre-logo-header"], /\[elegant\]$/, "each item shows the looks it suits");
assert.ok(listed.includes(fresh.id), "a section added on the site shows up without a release");
assert.ok(listed.includes("authix-app-header"), "wired sections are listed too");
assert.equal(new Set(listed).size, listed.length, "no id appears twice");

// The rules every website follows, the corner question, and photos by URL.
const answers = { context: { summary: "A bakery in Lahore" }, siteType: "services" };
const asked = (await call("neuctra-ui-design-plan", { request, preferences: answers })).questions;
assert.deepEqual(asked.find(({ id }) => id === "corners").options.map(({ value }) => value), ["smooth", "plain", "circular"]);
assert.ok(asked.every(({ options }) => options.length <= 4), "question tools take four options");
const all = { ...answers, corners: "plain", effectsMood: "modern", effects: "balanced", primaryAction: "Order", audience: "local customers", visuals: "photos", brandColor: "keep" };
for (const extra of [{ output: "plan" }, { budget: "small" }]) {
  const { websiteRules, visuals } = await call("neuctra-ui-design", { request, preferences: all, ...extra });
  assert.equal(websiteRules.rules.length, 7, "the website rules come with the page brief");
  assert.match(websiteRules.corners.css, /--radius-md: 0;/);
  assert.ok(visuals.photos.length && !visuals.images, "photos are looked up, not placeholders");
}
const later = await call("neuctra-ui-design", { request, preferences: all, output: "plan", sharedRules: false });
assert.ok(!later.websiteRules && !later.pageSpeed, "later pages do not get the shared rules again");
const app = await call("neuctra-ui-design", { request: "An admin dashboard for orders", output: "plan", preferences: { ...all, siteType: "web-app", density: "balanced" } });
assert.ok(app.layout && !app.websiteRules, "app screens do not get website rules");

// The catalogue fits the site type and look, and the rest stays reachable.
const ids = ({ catalogue }) => Object.values(catalogue).flatMap(Object.values).flatMap(Object.keys);
const short = await call("neuctra-ui-design-plan", { request, preferences: all });
assert.deepEqual(Object.keys(short.catalogue.template), ["Websites"]);
assert.ok(ids(short).length < listed.length && short.leftOut && !short.websiteRules);
assert.ok(Object.keys(short.catalogue.block.Headers).length >= 5);
assert.equal(ids(await call("neuctra-ui-design-plan", { request, preferences: all, fullCatalogue: true })).length, listed.length);
const appPlan = await call("neuctra-ui-design-plan", { request, preferences: { ...all, siteType: "web-app", density: "balanced" } });
assert.ok(!appPlan.catalogue.template.Websites && appPlan.catalogue.template.Dashboards);

// Design rules come from the component tool.
assert.deepEqual(names.sort(), ["get-neuctra-ui-component", "neuctra-ui-design", "neuctra-ui-design-plan", "neuctra-ui-seo-setup", "neuctra-ui-setup", "open-neuctra-ui-link", "validate-ui-code"]);
const looked = await call("get-neuctra-ui-component", { rules: [82, 5] });
assert.deepEqual([looked.rules.map(({ title }) => title), looked.notFound], [["Corner Style"], [5]]);
assert.equal((await call("get-neuctra-ui-component", { ruleGroups: ["website"] })).website.length, 7);

// Every rule number the data and code point at must exist.
const data = loadDataFromDisk();
const numbers = new Set(Object.values(data.aiDesignRules.blocks).flat().map(({ number }) => number));
assert.equal(numbers.size, 67);
const used = [JSON.stringify(data.layouts).matchAll(/"designRuleNumbers":\[([\d,]+)/g), JSON.stringify(data.registry).matchAll(/"ruleIds":\[([\d,]+)/g),
  JSON.stringify([data.aiDesignRules, data.theme]).matchAll(/rules? (\d+)/g),
  fs.readFileSync(local("../src/tools/neuctra-ui-design/plan.mjs"), "utf8").matchAll(/rules: \[([\d, ]+)/g)].flatMap((found) => [...found].flatMap((match) => match[1].split(",").map(Number)));
assert.ok(used.length > 100);
assert.deepEqual([...new Set(used.filter((number) => !numbers.has(number)))], [], "no link to a merged rule");

const seo = await call("neuctra-ui-seo-setup", {});
assert.ok(JSON.stringify(seo).length < 6_000 && seo.sections["on-page"].length === 11, "the overview is short");
assert.ok((await call("neuctra-ui-seo-setup", { sections: ["common-fixes"] })).common_fixes.fixes.length);

const build = (sections) => call("neuctra-ui-design", { sections });
const got = await build(["order-hero", "authix-app-header", "order-hero"]);
assert.deepEqual(got.sections.map(({ id }) => id), ["order-hero", "authix-app-header"], "plan order, no repeats");
assert.match(got.sections[0].text, /^# order-hero/);
assert.ok(got.sections[1].files["AppHeader.jsx"], "free wired sections return code");

// A full landing page: header, hero, 12 sections, closing action and footer.
const long = await build(catalog.filter(({ type }) => type === "block").slice(0, 16).map(({ id }) => id));
assert.equal(long.sections.length + (long.remaining?.length ?? 0), 16, "a full page fits in one call");

const large = await build(["restaurant", "order-hero"]);
assert.deepEqual([large.sections.map(({ id }) => id), large.remaining], [["restaurant"], ["order-hero"]], "large answers are split");

assert.ok((await build(["order-hero", "faq-rows"])).sections[1].error, "one failed section does not lose the others");
assert.ok((await raw("neuctra-ui-design", { sections: ["faq-rows"] })).isError);
assert.match((await build(["order-hero", "nope"])).sections[1].error, /no block or component "nope"/);

// Pro code must never be in the public data: listed, but locked.
const pro = await build(["authix-sign-in-split"]);
assert.deepEqual([pro.sections, pro.locked], [[], ["authix-sign-in-split"]]);

await client.close();

// Offline: a second copy of the module (nothing cached yet) falls back to the bundled catalogue.
globalThis.fetch = async () => { throw new Error("offline"); };
const { catalogByType } = await import("../src/tools/neuctra-ui-design/sections.mjs?offline");
assert.equal(Object.values((await catalogByType({})).block).flatMap(Object.keys).length, catalog.filter(({ type }) => type === "block").length);
console.log(`design plan: all checks passed (plan answer about ${Math.round(JSON.stringify(plan).length / 4000)}k tokens)`);
