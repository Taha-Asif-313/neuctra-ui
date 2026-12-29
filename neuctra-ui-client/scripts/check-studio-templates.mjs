// Self-check for Studio's interview and templates: node scripts/check-studio-templates.mjs
import assert from "node:assert/strict";
import { GOALS, goalsOf, siteSteps } from "../lib/studio/interview.js";
import { HEADERS, headerSection, lookOf, withHeader } from "../lib/studio/headers.js";
import { fitsBrief, forGoals, suggestTemplates, templateOf, withPhotos } from "../lib/studio/templates.js";

// The goal decides the questions.
const labels = (...goals) => siteSteps({ name: "A", x_goals: goals.map((key) => GOALS[key]).join(", ") }).map((step) => step.label);
assert.ok(labels("calls").includes("Hours") && !labels("calls").includes("Form"));
assert.ok(labels("leads").includes("Form") && !labels("leads").includes("Hours"));
assert.deepEqual(siteSteps({ x_goals: `${GOALS.calls}, ${GOALS.leads}` }).at(-1).needs, ["phone", "email"]);
assert.deepEqual(goalsOf({ x_goals: "Phone calls, something else" }), ["calls"]);
assert.deepEqual(goalsOf({}), []);
for (const keys of [[], Object.keys(GOALS)]) {
  const all = labels(...keys);
  assert.equal(new Set(all).size, all.length, "labels name the steps, so they must differ");
}

// The goal decides the page.
const page = { items: ["text-header", "hero-collage", "faq-rows", "footer-slim"], photos: [["a", "A"]] };
assert.deepEqual(forGoals(page, ["calls"]), ["text-header", "hero-collage", "faq-phone", "clinic-footer"]);
assert.deepEqual(forGoals(page, ["bookings", "leads"]), ["text-header", "hero-collage", "faq-rows", "visit-booking", "contact-split", "footer-slim"]);
assert.ok(!forGoals({ ...page, photos: undefined }, ["bookings"]).includes("visit-booking"), "its photo is a dentist");
assert.deepEqual(page.items.length, 4, "the template itself is not changed");

// The header: short labels, the goal's button, no link twice, and a second pass replaces the first.
const site = { title: "Bright", brief: { name: "Bright", phone: "0113 555", extras: [{ q: "What the website must bring the business", a: GOALS.leads }] }, sections: [{ id: "hero-collage", name: "Photo collage hero" }, { id: "service-cards", name: "Service cards" }, { id: "faq-phone", name: "Questions with phone" }, { id: "photo-cta", name: "Photo band" }, { id: "contact-split", name: "Contact form" }] };
for (const look of Object.keys(HEADERS)) {
  const { code } = headerSection(site, look);
  assert.ok(code.includes('[["Services","#service-cards"],["Questions","#faq-phone"]]') && code.includes('"#contact-split"') && code.includes('"tel:0113555"'), code);
  const twice = withHeader(withHeader(site, "line"), look);
  assert.equal(twice.sections.length, 6);
  assert.equal(lookOf(twice), look);
  assert.equal(twice.sections[0].code, code);
}

// Photos and their descriptions change together; decoration stays undescribed.
const block = { id: "x", code: '["/gallery/photos/one.webp", "Old"] photo: "/gallery/photos/two.webp", alt: "Old", x: "/gallery/photos/two.webp", name: "Keep" <img src="/gallery/photos/one.webp" alt="" />' };
assert.equal(withPhotos([block], [["a", "New A"], ["b", "New B"]])[0].code, '["/gallery/photos/a.webp", "New A"] photo: "/gallery/photos/b.webp", alt: "New B", x: "/gallery/photos/b.webp", name: "Keep" <img src="/gallery/photos/a.webp" alt="" />');

// Sample prices never reach a customer's site.
assert.ok(!fitsBrief({ id: "x", code: "<b>${total}</b>" }, { offer: "We clean" }));
assert.ok(!fitsBrief({ id: "visit-price", code: "" }, { offer: "From $40" }));
assert.ok(fitsBrief({ id: "x", code: "<b>{`${at}% clean`}</b>" }, {}));

const offered = [{ id: "moving", words: "move van" }, { id: "clinic", words: "dent" }, { id: "local-service", words: "repair" }, { id: "launch", words: "" }];
assert.deepEqual(suggestTemplates(offered, "We are movers with a van"), ["moving", "local-service", "launch"]);
assert.ok(!suggestTemplates([{ id: "therapy", words: "spa" }], "Bright Sparks").length);
assert.deepEqual(suggestTemplates(offered, "Something else", ["clinic", "gone"]), ["clinic", "local-service", "launch"]);

// Against the last build, when there is one: every website template keeps a header, an opening and a footer for a brief without prices.
const { default: library } = await import("../out/studio-library.json", { with: { type: "json" } }).catch(() => ({}));
if (library) {
  const header = (id) => templateOf(library.starters.find((starter) => starter.id === id), library, {}).blocks.header.code;
  assert.ok(header("clinic").includes("<svg") && !header("home-repair").includes("<svg"), "only a clinic has a tooth as its logo");
}
for (const starter of library?.starters.filter((item) => item.ai && item.kind === "site") ?? []) {
  for (const goals of [[], ...Object.keys(GOALS).map((key) => [key])]) {
    const { sections } = templateOf(starter, library, { offer: "We help people" }, goals).template;
    assert.ok(sections[0].name === "Header" && sections.at(-1).name === "Footer" && sections.some(({ id }) => id.includes("hero") || id === "element-heading") && sections.length >= 5, `${starter.id} ${goals}: ${sections.map(({ id }) => id)}`);
  }
}
console.log(`studio templates: all checks passed${library ? ` (${library.starters.length} starters)` : ", without a build"}`);
