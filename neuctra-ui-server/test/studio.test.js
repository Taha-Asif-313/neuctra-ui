import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { createStudioAI, normalizeSpec } from "../src/studio.js";
import { fakeAuthix } from "./fake-authix.js";

test("normalizeSpec makes any model output safe and complete", () => {
  const spec = normalizeSpec({
    style: { accent: "neon", heroLayout: "split" },
    hero: { headline: "  Fix   it  today  ".repeat(20) },
    services: { items: [{ title: "Repairs", icon: "NotAnIcon" }, { description: "no title" }, ...Array(20).fill({ title: "x" })] },
    faq: { items: [{ question: "No answer?" }] },
  });
  assert.equal(spec.style.accent, "green", "unknown accent falls back");
  assert.ok(spec.hero.headline.length <= 90 && !spec.hero.headline.includes("  "), "text is collapsed and capped");
  assert.equal(spec.services.items[0].icon, "Sparkles", "unknown icon falls back");
  assert.equal(spec.services.items.length, 8, "lists are capped; items without titles dropped");
  assert.equal(spec.faq.items.length, 0, "questions without answers are dropped");
  assert.equal(normalizeSpec(null).business.name, "Your business");
});

const groqReply = (plan) => async () => new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(plan) } }] }), { status: 200 });

test("generate takes contact details from the brief, never the model", async () => {
  const ai = createStudioAI({ apiKey: "k", model: "m", fetchImpl: groqReply({ business: { name: "X", phone: "555-INVENTED" }, hero: { headline: "Calm teeth" } }) });
  const spec = await ai.generate({ name: "Bright Dental", phone: "", email: "hi@bright.test", location: "Lahore" });
  assert.equal(spec.business.name, "Bright Dental");
  assert.equal(spec.business.phone, "", "invented phone removed");
  assert.equal(spec.business.address, "Lahore");
  assert.equal(spec.hero.headline, "Calm teeth");
});

test("edit only changes a contact detail the user typed", async () => {
  const before = normalizeSpec({ business: { name: "B", phone: "111", email: "a@b.co" } });
  const invent = createStudioAI({ apiKey: "k", model: "m", fetchImpl: groqReply({ ...before, business: { ...before.business, phone: "999" } }) });
  assert.equal((await invent.edit(before, "make the headline shorter")).business.phone, "111");
  const typed = createStudioAI({ apiKey: "k", model: "m", fetchImpl: groqReply({ ...before, business: { ...before.business, phone: "0300 1234567" } }) });
  assert.equal((await typed.edit(before, "change our phone to 0300 1234567")).business.phone, "0300 1234567");
});

test("a Groq 429 becomes a wait the client can retry after", async () => {
  const ai = createStudioAI({ apiKey: "k", model: "m", fetchImpl: async () => new Response("{}", { status: 429, headers: { "retry-after": "12" } }) });
  await assert.rejects(ai.generate({ name: "B", offer: "x" }), (error) => error.status === 429 && error.code === "AI_WAIT" && error.extra.retryAfter === 12);
});

test("studio routes: Pro only, credits, saved sites", async () => {
  const config = { production: false, authix: { appId: "app" }, sessionSecret: "x".repeat(40), clientOrigins: [], cookieSameSite: "lax", adminToken: "a".repeat(40), accountUrl: "" };
  let aiCalls = 0;
  const studioAI = {
    async generate(brief) { aiCalls++; return normalizeSpec({ business: { name: brief.name }, hero: { headline: "Hello" } }); },
    async edit(spec, instruction) { aiCalls++; return normalizeSpec({ ...spec, hero: { ...spec.hero, headline: instruction } }); },
  };
  const server = createApp({ config, authix: fakeAuthix(), studioAI }).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://localhost:${server.address().port}`;
  let cookie = "";
  const call = async (method, path, body, headers = {}) => {
    const res = await fetch(base + path, { method, headers: { "content-type": "application/json", "x-neuctra-client": "1", cookie, ...headers }, body: body && JSON.stringify(body) });
    const set = res.headers.get("set-cookie");
    if (set) cookie = set.split(";")[0];
    return { status: res.status, body: await res.json() };
  };
  try {
    const { body } = await call("POST", "/auth/signup", { name: "Ada", email: "ada@example.com", password: "correct horse" });
    const brief = { name: "Bright Dental", offer: "Family dentistry: check-ups, cleaning, fillings and whitening." };

    assert.equal((await call("POST", "/studio/generate", { brief })).body.error.code, "EMAIL_NOT_VERIFIED");
    await call("POST", "/auth/verify-email", { otp: "123456" });
    assert.equal((await call("POST", "/studio/generate", { brief })).body.error.code, "NEEDS_PRO", "free plan has no Studio");
    await call("POST", "/admin/plan", { userId: body.user.id, plan: "pro" }, { authorization: `Bearer ${config.adminToken}` });

    assert.equal((await call("POST", "/studio/generate", { brief: { name: "B", offer: "short" } })).status, 400);
    const generated = await call("POST", "/studio/generate", { brief });
    assert.equal(generated.status, 200);
    assert.deepEqual(generated.body.credits, { used: 1, limit: 30 });

    const edited = await call("POST", "/studio/edit", { spec: generated.body.spec, instruction: "Smile with confidence" });
    assert.equal(edited.body.spec.hero.headline, "Smile with confidence");
    assert.equal((await call("GET", "/studio/credits")).body.credits.used, 2);

    const saved = await call("POST", "/studio/sites", { name: "Bright Dental", spec: edited.body.spec });
    assert.equal(saved.status, 201);
    const id = saved.body.site.id;
    assert.equal((await call("GET", "/studio/sites")).body.sites.length, 1);
    assert.equal((await call("GET", `/studio/sites/${id}`)).body.site.spec.hero.headline, "Smile with confidence");
    assert.equal((await call("PUT", `/studio/sites/${id}`, { name: "Bright Dental v2", spec: edited.body.spec })).status, 200);
    assert.equal((await call("GET", "/studio/sites")).body.sites[0].name, "Bright Dental v2");
    assert.equal((await call("DELETE", `/studio/sites/${id}`)).status, 200);
    assert.equal((await call("GET", `/studio/sites/${id}`)).status, 404);
    assert.equal(aiCalls, 2);
  } finally {
    server.close();
  }
});

test("studio HTML mode: plan spends a credit, sections need its ticket, own key skips credits", async () => {
  const config = { production: false, authix: { appId: "app" }, sessionSecret: "x".repeat(40), clientOrigins: [], cookieSameSite: "lax", adminToken: "a".repeat(40), accountUrl: "" };
  const users = [];
  // A fake model: answers by what the prompt asks for.
  const studioAI = {
    async chat(messages, { user }) {
      users.push(user);
      const system = messages[0].content;
      if (system.includes("follow-up")) return JSON.stringify({ questions: [{ question: "Booking online?", options: ["Yes", "No"] }], templates: ["clinic", "not-offered"] });
      if (system.includes("senior product designer planning")) return JSON.stringify({ title: "Invented", accent: "blue", design: "Calm serif, soft shapes", sections: [{ id: "hero", name: "Hero", layout: "Split screen", components: ["Button", "Fake"] }, { id: "faq", name: "FAQ", components: ["Accordion"] }] });
      if (system.includes("choose ready-made blocks")) return JSON.stringify({ match: { hero: "video-hero", faq: "not-offered" } });
      if (system.includes("decide how to apply")) return JSON.stringify({ change: [{ id: "hero", what: "shorter" }] });
      return 'import { Button } from "@neuctra/ui";\nexport default function Hero() { return <Button>Go</Button>; }';
    },
  };
  const server = createApp({ config, authix: fakeAuthix(), studioAI }).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://localhost:${server.address().port}`;
  let cookie = "";
  const call = async (path, body) => {
    const res = await fetch(base + path, { method: "POST", headers: { "content-type": "application/json", "x-neuctra-client": "1", cookie, ...(path === "/admin/plan" && { authorization: `Bearer ${config.adminToken}` }) }, body: JSON.stringify(body) });
    const set = res.headers.get("set-cookie");
    if (set) cookie = set.split(";")[0];
    return { status: res.status, body: await res.json() };
  };
  try {
    const { body } = await call("/auth/signup", { name: "Ada", email: "ada@example.com", password: "correct horse" });
    await call("/auth/verify-email", { otp: "123456" });
    await call("/admin/plan", { userId: body.user.id, plan: "pro" });
    const brief = { name: "Bright Dental", offer: "Family dentistry: check-ups, cleaning, fillings and whitening.", extras: [{ q: "Theme", a: "Dark" }] };

    const asked = await call("/studio/questions", { kind: "site", brief });
    assert.equal(asked.body.questions[0].question, "Booking online?");
    assert.deepEqual(asked.body.templates, [], "no templates offered, none picked");
    const picked = await call("/studio/questions", { kind: "site", brief, templates: [{ id: "clinic", about: "Dental clinic." }, { id: "<x>", about: "bad id" }] });
    assert.deepEqual(picked.body.templates, ["clinic"], "only templates that were offered");

    const planned = await call("/studio/plan", { kind: "site", brief });
    assert.equal(planned.status, 200);
    assert.equal(planned.body.plan.title, "Bright Dental", "the name is the user's");
    assert.deepEqual(planned.body.plan.sections[1].components, ["Button"]);
    assert.equal(planned.body.plan.design, "Calm serif, soft shapes");
    assert.equal(planned.body.plan.sections[1].layout, "Split screen");
    assert.deepEqual(planned.body.credits, { used: 1, limit: 30 });
    const { plan, ticket } = planned.body;

    const noTicket = await call("/studio/section", { kind: "site", brief, plan, section: { id: "hero" } });
    assert.equal(noTicket.body.error.code, "NO_TICKET");
    const match = { kind: "site", plan, ids: ["hero"], blocks: [{ id: "video-hero", whenUse: "Clinics with a video." }] };
    assert.equal((await call("/studio/match", match)).body.error.code, "NO_TICKET");
    assert.deepEqual((await call("/studio/match", { ...match, ticket })).body.match, { hero: "video-hero" });
    const section = await call("/studio/section", { kind: "site", brief, plan, section: { id: "hero" }, ticket });
    assert.equal(section.status, 200);
    assert.match(section.body.section.code, /const Section = Hero;/);
    assert.deepEqual(section.body.section.uses.ui, ["Button"]);

    const spec = { kind: "site", format: "html", ...plan, sections: plan.sections.map((item) => (item.id === "hero" ? section.body.section : item)) };
    const routed = await call("/studio/route", { spec, instruction: "Make the hero shorter" });
    assert.deepEqual(routed.body.route.change, [{ id: "hero", what: "shorter" }]);
    assert.equal(routed.body.credits.used, 2);
    assert.equal((await call("/studio/edit", { spec, instruction: "x" })).status, 400, "HTML projects edit through /studio/route");

    const saved = await call("/studio/sites", { name: "Bright Dental", spec });
    assert.equal(saved.status, 201);
    assert.equal(saved.body.site.kind, "site");

    const ai = { provider: "openai", model: "gpt-x", apiKey: "sk-test-12345678" };
    const own = await call("/studio/plan", { kind: "app", brief, ai });
    assert.equal(own.status, 200);
    assert.equal(own.body.credits.used, 2, "own key: no credit spent");
    assert.deepEqual(users.at(-1), ai);
    const ownSection = await call("/studio/section", { kind: "app", brief, plan: own.body.plan, section: { id: own.body.plan.sections[0].id }, ai });
    assert.equal(ownSection.status, 200, "own key needs no ticket");
    assert.equal((await call("/studio/plan", { kind: "site", brief, ai: { provider: "x", model: "m", apiKey: "12345678" } })).status, 400);
  } finally {
    server.close();
  }
});
