// Runs before `next build`: public/ai-catalog.json tells an AI when to use each gallery
// item, and must list exactly the items in lib/gallery/items.js.
const assert = require("node:assert/strict");
const { items } = require("../lib/gallery/items");
const catalog = require("../public/ai-catalog.json");

const row = ({ id, type, category }) => `${id} (${type}, ${category})`;
assert.equal(new Set(items.map(({ id }) => id)).size, items.length, "Two gallery items share an id");
assert.deepEqual(
  catalog.map(row).sort(),
  items.map(({ id, area, group }) => row({ id, type: area.slice(0, -1), category: group })).sort(),
  "public/ai-catalog.json does not match lib/gallery/items.js",
);
// The same five looks the MCP asks the user to choose from (STYLES in its discovery.mjs).
const STYLES = ["technical", "elegant", "playful", "trust", "modern"];
for (const { id, type, category, whenUse, styles } of catalog) {
  assert.ok(whenUse?.trim(), `${id} has no whenUse in public/ai-catalog.json`);
  if (type === "block" || category === "Websites") assert.ok(styles?.length && styles.every((style) => STYLES.includes(style)), `${id} needs styles from: ${STYLES.join(", ")}`);
}
console.log(`AI catalog: ${catalog.length} items`);
