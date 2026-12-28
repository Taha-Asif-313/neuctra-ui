import { test } from "node:test";
import assert from "node:assert/strict";
import { createBudget, createChat, estimateTokens, readUserAI } from "../src/ai-client.js";
import { cleanSection, fillMessages, issueTicket, matchMessages, normalizeBlocks, normalizeFill, normalizeHtmlSpec, normalizeMatch, normalizePlan, normalizeRoute, normalizeWords, sectionMessages, templatePlan, ticketAllows } from "../src/studio-html.js";
import { normalizeAny } from "../src/studio.js";

test("budget: waits when the minute is full, frees tokens as it rolls", () => {
  let t = 0;
  const budget = createBudget(4000, () => t);
  assert.equal(budget.waitFor(3000), 0);
  budget.record(3000);
  assert.equal(budget.waitFor(2000), 60, "full: wait for the first call to age out");
  t = 30_000;
  assert.equal(budget.waitFor(2000), 30);
  t = 60_000;
  assert.equal(budget.waitFor(2000), 0);
  const big = createBudget(1000, () => t);
  assert.equal(big.waitFor(5000), 0, "a call bigger than the budget runs once the minute is empty");
});

test("shared key gives unused tokens back; the user's key is never paced", async () => {
  const reply = async () => new Response(JSON.stringify({ choices: [{ message: { content: "ok" } }], usage: { total_tokens: 500 } }), { status: 200 });
  const { chat, budget } = createChat({ apiKey: "k", model: "m", tokensPerMinute: 4000, fetchImpl: reply });
  await chat([{ role: "user", content: "hi" }], { maxTokens: 3500 });
  assert.equal(budget.waitFor(3400), 0, "only the 500 real tokens count");
  let calls = 0;
  const pending = createChat({ apiKey: "k", model: "m", tokensPerMinute: 6000, fetchImpl: () => (calls++, new Promise(() => {})) });
  const ask = () => pending.chat([{ role: "user", content: "hi" }], { maxTokens: 3200 });
  for (let i = 0; i < 3; i++) ask();
  await assert.rejects(ask(), { code: "AI_WAIT" }, "calls still running hold their expected tokens");
  assert.equal(calls, 3);
  let sent;
  const own = createChat({ fetchImpl: async (url, init) => ((sent = { url, init }), reply()) });
  await own.chat([{ role: "user", content: "x".repeat(40_000) }], { user: readUserAI({ provider: "anthropic", model: "claude-sonnet-5-5", apiKey: "sk-ant-12345678" }) });
  assert.equal(sent.url, "https://api.anthropic.com/v1/chat/completions");
  assert.equal(sent.init.headers.authorization, "Bearer sk-ant-12345678");
  assert.throws(() => readUserAI({ provider: "evil", model: "m", apiKey: "12345678" }), /Unknown AI provider/);
  assert.throws(() => readUserAI({ provider: "openai", model: "m m", apiKey: "12345678" }), /model/);
});

test("plan: only real components, unique ids, app tabs capped", () => {
  const plan = normalizePlan("app", {
    accent: "neon",
    screens: Array.from({ length: 7 }, (_, i) => ({ id: "home", name: `Screen ${i}`, components: ["Card", "MadeUp", "Card"], inNav: true, icon: "<script>" })),
  });
  assert.equal(plan.style.accent, "green");
  assert.equal(plan.sections.length, 6);
  assert.equal(new Set(plan.sections.map((s) => s.id)).size, 6);
  assert.deepEqual(plan.sections[0].components, ["Card"]);
  assert.equal(plan.sections.filter((s) => s.inNav).length, 5);
  assert.equal(plan.sections[0].icon, "Circle");
  assert.throws(() => normalizePlan("site", { sections: [] }), /empty plan/);
});

test("cleanSection: strips imports and fences, finds the component and what it uses", () => {
  const { code, uses } = cleanSection(`Here you go:
\`\`\`jsx
import { Button, Card, NotReal } from "@neuctra/ui";
import { Star } from "lucide-react";
import { useState } from "react";

function Pill() { return <span />; }
export default function Hero() {
  const [n] = useState(0);
  return <section><Badge text="New" /><Button iconBefore={<Star />}>Go</Button><ArrowRight /><Pill /></section>;
}
\`\`\``);
  assert.ok(!code.includes("import") && !code.includes("export"));
  assert.match(code, /const Section = Hero;/);
  assert.deepEqual(uses.ui.sort(), ["Badge", "Button", "Card"]);
  assert.deepEqual(uses.icons.sort(), ["ArrowRight", "Star"]);
  assert.deepEqual(cleanSection("function Section() { return <Fragment key=\"a\"><Star /></Fragment>; }").uses.icons, ["Star"], "Fragment comes from the page");
  assert.throws(() => cleanSection("no code here"), /without a component/);
});

test("tickets: signed, per user, per section, expiring", () => {
  const ticket = issueTicket("s".repeat(40), "u1", ["hero"], 0);
  assert.ok(ticketAllows("s".repeat(40), ticket, "u1", "hero", 1000));
  assert.ok(!ticketAllows("s".repeat(40), ticket, "u2", "hero", 1000), "another user");
  assert.ok(!ticketAllows("s".repeat(40), ticket, "u1", "faq", 1000), "another section");
  assert.ok(!ticketAllows("s".repeat(40), ticket, "u1", "hero", 31 * 60 * 1000), "expired");
  assert.ok(!ticketAllows("t".repeat(40), ticket, "u1", "hero", 1000), "wrong secret");
});

test("route and saved spec stay inside the project", () => {
  const spec = normalizeHtmlSpec({ kind: "site", sections: [{ id: "hero", name: "Hero", code: "function Section(){}" }] });
  const route = normalizeRoute("site", spec, { change: [{ id: "hero", what: "shorter" }, { id: "ghost", what: "x" }], add: [{ name: "Hero", after: "nope" }], remove: ["hero", "ghost"], style: { accent: "blue", theme: "neon" } });
  assert.deepEqual(route.change, [{ id: "hero", what: "shorter" }]);
  assert.equal(route.add[0].id, "hero-2", "new ids never collide");
  assert.equal(route.add[0].after, null);
  assert.deepEqual(route.remove, ["hero"]);
  assert.deepEqual(route.style, { accent: "blue", theme: "" });
  const saved = normalizeAny({ format: "html", kind: "app", brief: { name: "P", junk: "x", extras: [{ q: "Q", a: "A" }] }, sections: [{ name: "Home", code: 5 }] });
  assert.equal(saved.kind, "app");
  assert.equal(saved.sections[0].code, "");
  assert.equal(saved.brief.junk, undefined);
  assert.deepEqual(saved.brief.extras, [{ q: "Q", a: "A" }]);
});

test("builder projects keep their look and app screens; bad values never reach the page", () => {
  const part = (id, extra) => ({ id, name: id, code: "function Section() {}", ...extra });
  const saved = normalizeHtmlSpec({
    kind: "app",
    style: { accent: "blue", theme: "dark", color: "#AB12cd", tone: "warm", radius: "round", font: "serif" },
    sections: [part("home", { name: "" }), part("card", { screen: "home" }), part("lost", { screen: "gone" })],
  });
  assert.deepEqual(saved.style, { accent: "blue", theme: "dark", color: "#ab12cd", tone: "warm", radius: "round", font: "serif" });
  assert.deepEqual(saved.sections.map((item) => [item.id, item.name, item.screen]), [["home", "Section", undefined], ["card", "card", "home"], ["lost", "lost", undefined]]);
  assert.deepEqual(normalizeHtmlSpec({ style: { color: "red;}</style>", font: "x", tone: 1 } }).style, { accent: "green", theme: "light" });
  assert.equal(normalizeHtmlSpec({ sections: Array.from({ length: 30 }, (_, i) => part(`s${i}`)) }).sections.length, 24);
});

test("changing a builder section tells the AI to keep its components", () => {
  const plan = { title: "Shop", summary: "", style: { theme: "light" }, sections: [] };
  const ask = (code) => sectionMessages({ kind: "site", facts: "", plan, section: { id: "a", name: "A" }, code, change: "shorter" })[1].content;
  assert.match(ask("function Section() { return <Button><Price /></Button>; }"), /keep using them, with an import line: Button, Price\./);
  assert.doesNotMatch(ask("function Section() { return <p />; }"), /keep using them/);
});

test("ready-made blocks: only planned sections and offered blocks, each once, inside the free key's budget", () => {
  const plan = normalizeHtmlSpec({ sections: [{ id: "hero", name: "Hero" }, { id: "menu", name: "Menu" }, { id: "end", name: "End" }] });
  const blocks = normalizeBlocks([{ id: "order-hero", whenUse: "Food shops." }, { id: "food-menu", whenUse: "Dishes." }, { id: "Bad Id", whenUse: "x" }, { id: "no-text" }], { shared: true });
  assert.deepEqual(blocks.map(({ id }) => id), ["order-hero", "food-menu"]);
  assert.deepEqual(normalizeMatch({ match: { hero: "order-hero", menu: "order-hero", end: "invented", ghost: "food-menu" } }, plan.sections, blocks), { hero: "order-hero" });
  assert.deepEqual(normalizeMatch(null, plan.sections, blocks), {});
  const many = Array.from({ length: 400 }, (_, i) => ({ id: `block-${i}`, whenUse: "x".repeat(110) }));
  const shared = matchMessages({ kind: "site", plan, sections: plan.sections, blocks: normalizeBlocks(many, { shared: true }) });
  assert.ok(estimateTokens(shared) < 3000, "leaves room for the answer in 6,000 tokens");
  assert.equal(normalizeBlocks(many, { shared: false }).length, 400);
});

test("ready-made code: only its words are sent, and a half-filled block is refused", () => {
  const plan = normalizeHtmlSpec({ title: "Crumb", sections: [{ id: "hero", name: "Hero" }, { id: "menu", name: "Menu" }] });
  const sections = normalizeWords([{ id: "hero", words: ["Bright smiles", "29"] }, { id: "menu", words: ["Pizza", "Wings"] }, { id: "ghost", words: ["x"] }, { id: "hero", words: "x" }], plan);
  assert.deepEqual(sections.map(({ id }) => id), ["hero", "menu"]);
  const [, user] = fillMessages({ kind: "site", facts: "A bakery", plan, sections });
  assert.match(user.content, /A bakery[\s\S]*"hero.0": "Bright smiles",\s*"hero.1": "29"/);
  const fill = (words, options = {}, unfit = []) => normalizeFill({ unfit, words }, sections, { plan, ...options });
  assert.deepEqual(fill({ "hero.0": "Fresh bread", "hero.1": 12, "menu.0": "Rye", "ghost.0": "x" }), { hero: { 0: "Fresh bread", 1: "12" } }, "menu misses a line");
  assert.deepEqual(fill({ "hero.0": "Fresh bread", "hero.1": "12" }, {}, ["hero"]), {}, "the AI said it does not fit");
  const address = [{ id: "a", words: ["Send", "40 Park Row"] }];
  assert.deepEqual(normalizeFill({ words: { "a.0": "Send", "a.1": "40 Park Row" } }, address, { plan }), {}, "a sample address never stays");
  assert.deepEqual(normalizeFill({ words: { "a.0": "Send", "a.1": "14 Mill Lane" } }, address, { plan }), { a: { 0: "Send", 1: "14 Mill Lane" } });
  assert.deepEqual(fill({ "hero.0": "Bright smiles", "menu.1": "Rye" }, { change: "x" }), { menu: { 1: "Rye" } }, "a change may touch one word");
  const ask = (change) => fillMessages({ kind: "site", facts: "", plan, sections: [{ id: "faq", name: "FAQ", goal: "", content: "", words: ["Do you offer vegetarian options here?"] }], change })[1].content;
  assert.match(ask(), /"faq.0": "<question, about 40 characters>"/, "sample claims are never shown to the AI");
  assert.match(ask("shorter"), /vegetarian/, "a change needs the real words");
  assert.deepEqual(normalizeFill(null, sections, { plan }), {});
});

test("every website gets a header and a footer whose links reach real sections", () => {
  const plan = normalizePlan("site", { sections: [{ id: "nav", name: "Navigation" }, { id: "hero", name: "Hero" }, { id: "footer", name: "Contact" }, { name: "Footer" }] });
  assert.deepEqual(plan.sections.map(({ id }) => id), ["header", "hero", "footer-section", "footer"]);
  assert.match(plan.sections[0].content, /Hero \(#hero\), Contact \(#footer/);
  assert.ok(!normalizePlan("app", { screens: [{ name: "Home" }] }).sections.some(({ id }) => id === "header"), "apps have a tab bar instead");
  const sections = [{ id: "header", words: ["Work", "#work", "How", "#how"] }];
  const words = { "header.0": "Hero", "header.1": "#hero", "header.2": "More", "header.3": "#made-up" };
  assert.deepEqual(normalizeFill({ words }, sections, { plan }), { header: { 0: "Hero", 1: "#hero", 2: "More", 3: "#top" } });
  const contact = [{ id: "footer", words: ["tel:+15550123", "mailto:a@b.c"] }];
  const wrong = { words: { "footer.0": "tel:+4401904", "footer.1": "mailto:x@y.z" } };
  assert.deepEqual(normalizeFill(wrong, contact, { plan, phone: "01904 555 010" }), { footer: { 0: "tel:01904555010", 1: "#top" } }, "call links are the user's own number");
  assert.match(sectionMessages({ kind: "site", facts: "", plan, section: plan.sections[0] })[1].content, /one <header> element[\s\S]*#hero/);
});

test("a template is planned without the AI, header and footer included", () => {
  const brief = { name: "Crumb", offer: "We bake bread. Every day." };
  const plan = templatePlan("site", { style: { color: "#b45309", font: "evil" }, sections: [{ id: "text-header", name: "Header" }, { id: "order-hero", name: "Welcome" }] }, brief);
  assert.deepEqual(plan.sections.map(({ id }) => id), ["header", "order-hero", "footer"]);
  assert.equal(plan.summary, "We bake bread.");
  assert.deepEqual(plan.style, { accent: "green", theme: "light", color: "#b45309" });
  assert.equal(templatePlan("site", { sections: "x" }, brief), null);
});

test("a cut-off answer is refused", async () => {
  const { chat } = createChat({ apiKey: "k", model: "m", fetchImpl: async () => Response.json({ choices: [{ finish_reason: "length", message: { content: "function Sec" } }] }) });
  await assert.rejects(chat([{ role: "user", content: "hi" }], { whole: true }), { code: "AI_CUT" });
});
