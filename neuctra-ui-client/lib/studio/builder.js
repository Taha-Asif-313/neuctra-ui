// The Studio builder's changes to a project. Each takes a spec and returns a new one.
// In an app, a part with `screen` belongs to that screen; one without is a screen itself.

export const MAX_PARTS = 24; // the server keeps this many
export const MAX_TABS = 5;
const NO_CODE = { ui: [], icons: [] };

export const blankSpec = (kind, style) => ({
  kind,
  format: "html",
  version: 1,
  title: kind === "app" ? "My app" : "My website",
  summary: "",
  style: { accent: "green", theme: "light", ...style },
  design: "",
  brief: {},
  sections: kind === "app" ? [blankScreen([], "Home", "House")] : [],
});

function newId(sections, base) {
  const taken = new Set(sections.map((item) => item.id));
  const start = base.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "part";
  let id = start;
  for (let n = 2; taken.has(id); n++) id = `${start}-${n}`;
  return id;
}

const tabsOf = (sections) => sections.filter((item) => item.inNav).length;
const blankScreen = (sections, name, icon) => ({ id: newId(sections, name), name, goal: "", content: "", layout: "", components: [], inNav: tabsOf(sections) < MAX_TABS, icon, code: "function Section() {\n  return null;\n}", uses: NO_CODE });

export const screensOf = (spec) => (spec.kind === "app" ? spec.sections.filter((item) => !item.screen) : []);
/** The parts shown together: the whole website, or one app screen. */
export const partsOf = (spec, screen) => (spec.kind === "app" ? spec.sections.filter((item) => item.id === screen || item.screen === screen) : spec.sections);

export const addScreen = (spec, name = "Screen") => {
  const screen = blankScreen(spec.sections, name, "Circle");
  return { spec: { ...spec, sections: [...spec.sections, screen] }, id: screen.id };
};

/** Adds a library item at a place among the visible parts. A whole-screen item becomes a new app screen. */
export function addItem(spec, item, { index, screen } = {}) {
  const asScreen = spec.kind === "app" && item.type === "page";
  const [name, icon] = asScreen && item.screen ? [item.screen.label, item.screen.icon] : [item.title, "Circle"];
  const part = {
    id: newId(spec.sections, name),
    name,
    goal: item.description ?? "",
    content: "",
    layout: "",
    components: [],
    ...(spec.kind === "app" && { inNav: asScreen && tabsOf(spec.sections) < MAX_TABS, icon, ...(!asScreen && { screen }) }),
    code: item.code,
    uses: item.uses,
  };
  if (asScreen) return { spec: { ...spec, sections: [...spec.sections, part] }, id: part.id };
  const parts = partsOf(spec, screen);
  // In an app the screen itself is always the first part.
  const at = Math.max(spec.kind === "app" ? 1 : 0, Math.min(index ?? parts.length, parts.length));
  return { spec: { ...spec, sections: insertAt(spec.sections, parts, at, part) }, id: part.id };
}

function insertAt(sections, parts, at, part) {
  const next = parts[at];
  const place = next ? sections.indexOf(next) : parts.length ? sections.indexOf(parts.at(-1)) + 1 : sections.length;
  return [...sections.slice(0, place), part, ...sections.slice(place)];
}

/** Puts the visible parts in a new order (a list of ids); everything else stays put. */
export function reorder(spec, ids) {
  const moving = new Set(ids);
  const queue = ids.map((id) => spec.sections.find((item) => item.id === id));
  return { ...spec, sections: spec.sections.map((item) => (moving.has(item.id) ? queue.shift() : item)) };
}

export function move(spec, id, step) {
  const part = spec.sections.find((item) => item.id === id);
  const ids = (spec.kind !== "app" ? spec.sections : part.screen ? spec.sections.filter((item) => item.screen === part.screen) : screensOf(spec)).map((item) => item.id);
  const from = ids.indexOf(id);
  const to = from + step;
  if (to < 0 || to >= ids.length) return spec;
  [ids[from], ids[to]] = [ids[to], ids[from]];
  return reorder(spec, ids);
}

/** A copy right after the original. Copying a screen copies what is on it. */
export function duplicate(spec, id) {
  const source = spec.sections.find((item) => item.id === id);
  let sections = spec.sections;
  const copy = { ...source, id: newId(sections, source.id), name: `${source.name} copy`.slice(0, 40), ...(source.inNav && { inNav: tabsOf(sections) < MAX_TABS }) };
  const place = sections.indexOf(source) + 1;
  sections = [...sections.slice(0, place), copy, ...sections.slice(place)];
  if (spec.kind === "app" && !source.screen) {
    for (const child of spec.sections.filter((item) => item.screen === id)) sections = [...sections, { ...child, id: newId(sections, child.id), screen: copy.id }];
  }
  return { spec: { ...spec, sections }, id: copy.id };
}

/** Removing a screen removes what is on it. */
export const remove = (spec, id) => ({ ...spec, sections: spec.sections.filter((item) => item.id !== id && item.screen !== id) });

export const update = (spec, id, patch) => ({ ...spec, sections: spec.sections.map((item) => (item.id === id ? { ...item, ...patch } : item)) });

export function fromStarter(starter, library) {
  let spec = { ...blankSpec(starter.kind, starter.style), sections: [] };
  for (const id of starter.items) {
    const item = library.items.find((entry) => entry.id === id);
    spec = addItem(spec, starter.kind === "app" ? { ...item, type: "page" } : item).spec;
  }
  return spec;
}
