// Mode-aware search: a request for a merged-in component gets the right mode,
// and a plain request keeps the base component.
import assert from "node:assert/strict";
import fs from "node:fs";
import { modeFor } from "../src/tools/get-neuctra-ui-component/index.mjs";
import { activeRegistry } from "../src/load-data.mjs";

const { components } = activeRegistry(JSON.parse(fs.readFileSync(new URL("../data/components.json", import.meta.url), "utf8")));
const by = Object.fromEntries(components.map((c) => [c.name, c]));
const cases = [
  ["Modal", "side drawer panel", "Drawer"], ["Modal", "bottom sheet actions", "ActionSheet"], ["Modal", "confirmation dialog", null],
  ["Select", "searchable autocomplete", "Combobox"], ["Select", "country select", null],
  ["DatePicker", "date range picker", "DateRangePicker"], ["DatePicker", "date and time", "DateTimePicker"], ["DatePicker", "birthday date picker", null],
  ["Table", "sortable data table", "DataTable"], ["Table", "simple table", null],
  ["Button", "copy to clipboard", "CopyButton"], ["Button", "submit button", null],
  ["Slider", "price range filter", "RangeSlider"], ["Slider", "volume slider", null],
];
for (const [name, request, want] of cases) assert.equal(modeFor(by[name], request)?.replaces ?? null, want, `${name} "${request}"`);
for (const c of components) for (const m of c.modes ?? []) {
  const p = c.props.find((x) => x.name === m.prop);
  if (!m.value.startsWith("(") && m.value !== "true") for (const v of m.value.split("|")) assert.ok(p.type.includes(`"${v}"`), `${c.name}.${m.prop} type lists "${v}"`);
}
console.log("component search: all checks passed");
