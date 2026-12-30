// The Studio builder's changes to a project. Each takes a spec and returns a new one.
// In an app, a part with `screen` belongs to that screen; one without is a screen itself.

/** The AI chat is hidden: people start from a blank page or a finished one. true brings it back. */
export const AI_CHAT = false;
export const MAX_PARTS = 24; // the server keeps this many
const TITLES = { site: "My website", app: "My app", web: "My web app" };
const NO_CODE = { ui: [], icons: [] };

/** studio: "site", "app" (a mobile app) or "web" (a web app: an app whose screens are pages with a side menu). */
export const blankSpec = (studio, style) => ({
  kind: studio === "site" ? "site" : "app",
  ...(studio === "web" && { studio }),
  format: "html",
  version: 1,
  title: TITLES[studio],
  summary: "",
  style: { accent: "green", theme: "light", ...style },
  design: "",
  brief: {},
  sections: studio !== "site" ? [blankScreen([], "Home", "House")] : [],
});

function newId(sections, base) {
  const taken = new Set(sections.map((item) => item.id));
  const start = base.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "part";
  let id = start;
  for (let n = 2; taken.has(id); n++) id = `${start}-${n}`;
  return id;
}

const tabsOf = (sections) => sections.filter((item) => item.inNav).length;
/** A phone's tab bar holds five, the side menu of a web app more. */
export const roomInMenu = ({ studio, sections }) => tabsOf(sections) < (studio === "web" ? 8 : 5);
const blankScreen = (sections, name, icon, inNav = true) => ({ id: newId(sections, name), name, goal: "", content: "", layout: "", components: [], inNav, icon, code: "function Section() {\n  return null;\n}", uses: NO_CODE });

/** Which Studio a project belongs to. */
export const studioOf = (item) => (item.kind !== "app" ? "site" : item.studio === "web" ? "web" : "app");
export const STUDIOS = {
  site: { title: "Website Studio", noun: "website", path: "/studio", back: "/dashboard/websites", list: "Websites", groups: ["Websites"] },
  app: { title: "Mobile App Studio", noun: "app", path: "/app-studio", back: "/dashboard/apps", list: "Apps", groups: ["Mobile apps"] },
  web: { title: "Web App Studio", noun: "web app", path: "/web-app-studio", back: "/dashboard/web-apps", list: "Web apps", groups: ["Web apps", "Dashboards"] },
};

// A mobile template opens as its shell (the code its screens share) plus one part per screen.
const innerScreen = (name) => `function Section({ show }) {\n  return show("${name}");\n}`;
/** The template screen a part draws, or undefined. */
export const innerOf = (part) => part.code?.match(/^function Section\(\{ show \}\) \{\n {2}return show\("([\w-]+)"\);\n\}$/)?.[1];
const APP_GROUPS = ["Apps", "Dashboards"];
export const isPhone = (item) => item.id.startsWith("mobile-");
/** What the Add panel offers: phone screens or web app pages with components, or sections and website pages for a site. */
export function offered(spec, items) {
  const studio = studioOf(spec);
  if (studio === "site") return items.filter((item) => !isPhone(item) && !APP_GROUPS.includes(item.group));
  const hidden = studio === "web" ? isPhone : (item) => [...APP_GROUPS, "Website pages"].includes(item.group);
  const screens = items.filter((item) => item.screen && !hidden(item)).sort((a, b) => (b.type === "page") - (a.type === "page")).map((item) => ({ ...item, type: "page" }));
  // The template's own screens that were deleted, to put back.
  const shell = spec.sections.find((item) => item.shell);
  const own = JSON.parse(shell?.code.match(/^const SCREENS = (\[.*\]);$/m)?.[1] ?? "[]").filter(([id]) => !spec.sections.some((item) => innerOf(item) === id));
  const back = own.map(([id, title]) => ({ id: `own-${id}`, type: "page", group: `Deleted from ${shell.name}`, title, icon: "Undo2", screen: { label: title, icon: "Circle" }, code: innerScreen(id), uses: NO_CODE }));
  return [...back, ...screens, ...items.filter((item) => item.type === "component")];
}
/** Where a part's words are: in its own code, or for a template's screen in the shell's. */
export function sourceOf(spec, part) {
  const only = innerOf(part);
  const holder = only ? spec.sections.find((item) => item.shell) : part;
  return { id: holder.id, code: holder.code, only };
}

export const screensOf = (spec) => (spec.kind === "app" ? spec.sections.filter((item) => !item.screen && !item.shell) : []);
/** The parts shown together: the whole website, or one app screen. */
export const partsOf = (spec, screen) => (spec.kind === "app" ? spec.sections.filter((item) => item.id === screen || item.screen === screen) : spec.sections);

export const addScreen = (spec, name = "Screen") => {
  const screen = blankScreen(spec.sections, name, "Circle", roomInMenu(spec));
  return { spec: { ...spec, sections: [...spec.sections, screen] }, id: screen.id };
};

/** Adds a library item at a place among the visible parts. A whole-screen item becomes a new app screen. */
export function addItem(spec, item, { index, screen } = {}) {
  const asScreen = spec.kind === "app" && item.type === "page";
  const [name, icon] = asScreen && item.screen ? [item.screen.label, item.screen.icon] : [item.title, "Circle"];
  const part = {
    id: newId(spec.sections, innerOf(item) ?? name), // the template's buttons open its screens by these ids
    name,
    goal: item.description ?? "",
    content: "",
    layout: "",
    components: [],
    ...(spec.kind === "app" && { inNav: asScreen && item.screen?.tab !== false && roomInMenu(spec), icon, ...(!asScreen && { screen }) }),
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
  const copy = { ...source, id: newId(sections, source.id), name: `${source.name} copy`.slice(0, 40), ...(source.inNav && { inNav: roomInMenu(spec) }) };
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

/** A finished page from the gallery (/studio-pages/<id>.json), with its own colours and font. */
export function fromPage(page, item) {
  const blank = blankSpec(page.screens ? "app" : item.group === "Websites" ? "site" : "web", { own: true });
  if (blank.kind === "site") return { ...addItem(blank, page).spec, title: item.title };
  if (blank.studio) return { ...addItem({ ...blank, sections: [] }, { ...page, type: "page", screen: { label: "Home", icon: "House" } }).spec, title: item.title };
  const part = { goal: "", content: "", layout: "", components: [], uses: NO_CODE };
  const shell = { ...part, id: "app-shell", name: item.title, shell: true, inNav: false, icon: "Circle", code: page.code, uses: page.uses };
  return { ...blank, title: item.title, sections: [shell, ...page.screens.map((screen) => ({ ...part, ...screen, code: innerScreen(screen.id) }))] };
}

export function fromStarter(starter, library) {
  let spec = { ...blankSpec(starter.kind, starter.style), sections: [] };
  for (const id of starter.items) {
    const item = library.items.find((entry) => entry.id === id);
    spec = addItem(spec, starter.kind === "app" ? { ...item, type: "page" } : item).spec;
  }
  return spec;
}
