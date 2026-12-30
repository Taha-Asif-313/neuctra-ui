// Which template suits a business, and what goes into its page. Plain imports only, so
// scripts/check-studio-templates.mjs can run it in plain Node.

import { labelOf } from "./headers.js";

// A price list cannot be filled truthfully when the user gave no prices. In JSX, >${x} shows an amount.
const SHOWS_PRICES = /<Price|\b(price|was|amount|month|year):\s*\d|>\s*\$\{|\$\$\{|currency:/;
const GIVES_PRICES = /[$£€₹₨¥]|\b(rs|pkr|inr|usd|eur|gbp|aed|sar|prices?|pricing|costs?)\b/i;

// The AI rewrites words, so these would keep something untrue. Still in the builder.
const NOT_FOR_AI = new Set([
  // Facts only the owner has: products, routes, reviews, staff.
  "shop-shell", "find-us-map", "quote-spotlight", "team-roster", "dentist-cards", "person-match", "frank-notes",
  // Sums with sample prices, times or places inside the code.
  "hero-booking", "give-hero", "visit-price", "fee-tabs", "cost-bars", "pricing-slider", "scope-picker", "monthly-cost", "made-to-measure", "van-loader", "plot-planner", "live-invoice", "bundle-builder", "trade-in", "seat-picker", "ticket-counter", "floor-picker", "class-week", "visit-minutes", "money-split",
]);

/** Whether a block can be filled truthfully from this brief. */
export const fitsBrief = (item, brief) => !NOT_FOR_AI.has(item.id) && (!SHOWS_PRICES.test(item.code) || GIVES_PRICES.test(JSON.stringify(brief ?? {})));

const PHOTO = /("\/gallery\/photos\/)([\w-]+)(\.webp")((?:, alt: |\s+alt=|, )"[^"]*")?/g;

/** Every photo in these blocks, once. */
export const photosIn = (items) => [...new Set(items.flatMap((item) => [...item.code.matchAll(PHOTO)].map((match) => match[2])))];

/** The blocks with a template's own photos and their descriptions, in page order. photos: [[file, description]]. */
export function withPhotos(items, photos) {
  if (!photos) return items;
  const next = new Map(photosIn(items).map((file, index) => [file, photos[index % photos.length]]));
  return items.map((item) => ({
    ...item,
    code: item.code.replace(PHOTO, (_, before, file, after, alt) => {
      const [name, text] = next.get(file);
      // An empty description marks a photo as decoration: it stays empty.
      return before + name + after + (alt ? (/""$/.test(alt) ? alt : alt.replace(/"[^"]*"$/, () => JSON.stringify(text))) : "");
    }),
  }));
}

/** The clinic header has a tooth as its logo, and the AI cannot change drawings. */
export const withoutTooth = (item) => ({ ...item, code: item.code.replace(/<svg(?:(?!<\/svg>).)*?<path d="M7\.4 2C(?:(?!<\/svg>).)*<\/svg>/g, "") });

const isFooter = (id) => id.includes("foot");
const QUESTIONS = new Set(["faq-rows", "faq-search", "faq-photo", "faq-phone", "large-questions", "topic-faq"]);

/** A template's block ids, changed to bring what the owner wants from the site. */
export function forGoals({ items, photos }, goals) {
  let ids = [...items];
  const add = (id) => {
    if (!ids.includes(id)) ids.splice(isFooter(ids.at(-1)) ? -1 : ids.length, 0, id);
  };
  const footer = (id) => { ids = ids.map((item) => (isFooter(item) ? id : item)); };
  if (goals.includes("visits")) footer("footer-hours");
  if (goals.includes("calls")) {
    ids = ids.map((id) => (QUESTIONS.has(id) ? "faq-phone" : id));
    footer("clinic-footer");
  }
  // The booking block shows a dentist, so it needs a template that brings its own photos.
  if (goals.includes("bookings") && !ids.includes("table-booking")) add(photos ? "visit-booking" : "contact-split");
  if (goals.includes("leads") || goals.includes("orders")) add("contact-split");
  if (goals.includes("signups")) add("newsletter-cta");
  return [...new Set(ids)];
}

/** A template's blocks that this brief can fill, as the server's plan takes them. */
export function templateOf(starter, library, brief, goals = []) {
  const site = starter.kind !== "app";
  const chosen = (site ? forGoals(starter, goals) : starter.items).map((id) => library.items.find((item) => item.id === id)).filter((item) => !site || fitsBrief(item, brief));
  const items = withPhotos(starter.id === "clinic" ? chosen : chosen.map(withoutTooth), starter.photos);
  const names = items.map((item) => (!["Headers", "Footers"].includes(item.group) || !site ? item.screen?.label ?? labelOf(item.id) ?? item.title : isFooter(item.id) ? "Footer" : "Header"));
  const blocks = Object.fromEntries(items.map((item, i) => [["Header", "Footer"].includes(names[i]) ? names[i].toLowerCase() : item.id.toLowerCase(), item]));
  const sections = items.map((item, i) => ({ id: item.id.toLowerCase(), name: names[i], goal: item.description, ...(!site && { inNav: true, icon: item.screen?.icon }) }));
  return { blocks, template: { style: starter.style, sections } };
}

const GENERAL = ["local-service", "launch"];

/**
 * The three templates to show first. best: the AI's picks, which may be missing;
 * then the ones whose words are in the brief; then the two that suit anyone.
 */
export function suggestTemplates(templates, text, best = []) {
  const said = text.toLowerCase().match(/[a-z]+/g) ?? [];
  // Three letters or fewer must be the whole word: "spa" is not in "Sparks".
  const means = (word, stem) => (stem.length > 3 ? word.startsWith(stem) : word === stem || word === `${stem}s`);
  const score = ({ words = "" }) => words.split(" ").filter((stem) => stem && said.some((word) => means(word, stem))).length;
  const scored = templates.map((item) => ({ id: item.id, score: score(item) })).filter((item) => item.score).sort((a, b) => b.score - a.score);
  const known = new Set(templates.map(({ id }) => id));
  return [...new Set([...best, ...scored.map(({ id }) => id), ...GENERAL])].filter((id) => known.has(id)).slice(0, 3);
}
