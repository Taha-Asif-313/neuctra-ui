// Writes lib/modeProps/<Component>.json (one file each, so a page bundles only its own): for each component with modes (e.g. <Select combobox>),
// the props that mode accepts, read from the @neuctra/ui registry.
// Usage: node scripts/sync-mode-props.mjs [path/to/registry/components.json]
import fs from "node:fs";

const src = process.argv[2] || "../neuctra-ui-package/registry/components.json";
const reg = JSON.parse(fs.readFileSync(src, "utf8"));
const comps = Array.isArray(reg) ? reg : reg.components;
const byName = Object.fromEntries(comps.map((c) => [c.name, c]));

const out = {};
for (const c of comps) {
  const modes = (c.modes || []).filter((m) => m.props?.length && byName[m.replaces]);
  if (!modes.length) continue;
  out[c.name] = modes.map(({ prop, value, replaces, props }) => ({
    prop,
    value,
    replaces,
    props: props.map((name) => {
      const p = byName[replaces].props.find((x) => x.name === name);
      return { name, type: p.type, required: p.required, default: p.default, description: p.description };
    }),
  }));
}
fs.rmSync("lib/modeProps", { recursive: true, force: true });
fs.mkdirSync("lib/modeProps");
for (const [name, modes] of Object.entries(out)) fs.writeFileSync(`lib/modeProps/${name}.json`, JSON.stringify(modes) + "\n");
console.log(`mode props: ${Object.keys(out).length} components`);
