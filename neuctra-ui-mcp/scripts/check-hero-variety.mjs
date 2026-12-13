// Self-check: hero picks vary by site context and never default to aurora.
// Run: node scripts/check-hero-variety.mjs
import assert from "node:assert/strict";
import { loadDataFromDisk } from "../src/load-data.mjs";
import { designPage } from "../src/tools/neuctra-ui-design/index.mjs";

const data = await loadDataFromDisk();
const run = (request, extra = {}) => designPage(data, {
  request, skipQuestions: true,
  preferences: { siteType: "product-landing", effects: "expressive", ...extra.preferences },
  ...extra,
});
const hero = (r) => {
  const section = r.designUi?.effectsPlan?.sections?.find((s) => Array.isArray(s.effects) && s.effects.some((e) => e.role === "heroBackground"));
  const bg = section?.effects.find((e) => e.role === "heroBackground");
  const ix = section?.effects.find((e) => e.role === "interaction");
  return { signature: r.landingPlan?.brief?.plan?.find((p) => p.slot === "hero")?.id, bg: bg?.pick.component, options: bg?.alternatives, interaction: ix?.pick.component };
};

const requests = [
  "Notlix: AI notes app with an encrypted vault the AI can never open, for developers and founders",
  "A luxury boutique hotel landing page in Lisbon",
  "A kids coding game for schools",
  "Family law firm offering divorce and custody consultations",
  "AI meeting assistant SaaS that writes summaries",
];
const seen = new Set();
for (const r of requests) {
  const h = hero(run(r));
  console.log(r.slice(0, 40).padEnd(42), JSON.stringify(h));
  assert.notEqual(h.signature, "aurora-waves-hero", `aurora hero picked without being asked: ${r}`);
  assert.ok(h.bg, `no hero background for: ${r}`);
  seen.add(h.bg);
}
assert.ok(seen.size >= 4, "hero backgrounds should differ across contexts");

const base = hero(run(requests[0]));
const retry = hero(run(requests[0], { variation: 3, avoid: [base.bg, base.signature] }));
assert.notEqual(retry.bg, base.bg, "variation/avoid must change the backdrop");
assert.equal(hero(run("Product launch with an aurora and waves animated background")).signature, "aurora-waves-hero");
assert.ok(run(requests[0]).designThinking?.steps?.length, "plans must carry the design-thinking step");
assert.match(designPage(data, { signatures: ["kinetic-headline"] }).useAs, /Reference code/);
console.log("ok");
