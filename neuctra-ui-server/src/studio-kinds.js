// Studio project kinds beyond websites: a mobile app design and a system architecture.
// Same idea as the site plan: the AI writes a small JSON plan, hand-built Neuctra UI
// templates in the client draw it. Every plan is sanitized here: model output is untrusted.

// Keep in sync with neuctra-ui-client/components/studio/site/options.js. Shared by every kind.
export const ACCENTS = ["green", "blue", "violet", "rose", "amber", "teal", "slate"];

const str = (value, max) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "");
const oneOf = (value, list, fallback) => (list.includes(value) ? value : fallback);
const list = (value, max, map) => (Array.isArray(value) ? value.slice(0, 60).map(map).filter(Boolean).slice(0, max) : []);
const slug = (text) => str(text, 40).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30);

// ---------- Mobile app design ----------

// Keep in sync with neuctra-ui-client/components/studio/app/AppScreens.js (APP_ICONS, BLOCKS).
export const APP_ICONS = ["Home", "Search", "User", "Settings", "Bell", "Heart", "Star", "Calendar", "MessageCircle", "ShoppingBag", "CreditCard", "MapPin", "Camera", "Image", "Music", "Play", "BookOpen", "Dumbbell", "Utensils", "Car", "Plane", "Wallet", "ChartBar", "Clock", "Users", "Sparkles", "Leaf", "Stethoscope", "PawPrint", "Gift"];
const BLOCK_TYPES = ["header", "hero", "search", "chips", "stats", "cards", "list", "form", "text", "button", "profile"];
const FIELD_TYPES = ["text", "email", "password", "number", "date", "textarea", "toggle"];
const icon = (value) => oneOf(value, APP_ICONS, "Sparkles");

function normalizeBlock(raw) {
  const b = raw && typeof raw === "object" ? raw : {};
  const type = oneOf(b.type, BLOCK_TYPES, null);
  if (!type) return null;
  const items = (max, map) => list(b.items, max, map);
  const titled = (item) => {
    const title = str(item?.title, 60);
    return title && { title, subtitle: str(item?.subtitle, 100), meta: str(item?.meta, 24), icon: icon(item?.icon) };
  };
  switch (type) {
    case "header":
      return { type, title: str(b.title, 50) || "Screen", subtitle: str(b.subtitle, 100) };
    case "hero":
      return { type, title: str(b.title, 60), body: str(b.body, 160), cta: str(b.cta, 24) };
    case "search":
      return { type, placeholder: str(b.placeholder, 50) || "Search" };
    case "chips":
      return { type, items: items(8, (item) => str(item, 24)) };
    case "stats":
      return { type, items: items(4, (item) => str(item?.label, 30) && { label: str(item.label, 30), value: str(item?.value, 16) }) };
    case "cards":
    case "list":
      return { type, title: str(b.title, 50), items: items(type === "cards" ? 6 : 8, titled) };
    case "form":
      return { type, fields: list(b.fields, 6, (field) => str(field?.label, 40) && { label: str(field.label, 40), type: oneOf(field?.type, FIELD_TYPES, "text") }), submit: str(b.submit, 24) || "Continue" };
    case "text":
      return { type, body: str(b.body, 400) };
    case "button":
      return { type, label: str(b.label, 30) || "Continue", variant: oneOf(b.variant, ["primary", "secondary"], "primary") };
    case "profile":
      return { type, name: str(b.name, 50), subtitle: str(b.subtitle, 80), rows: list(b.rows, 8, (row) => str(row, 40)) };
  }
}

/** A complete, safe mobile app design plan from anything. */
export function normalizeApp(raw = {}) {
  const r = raw && typeof raw === "object" ? raw : {};
  const seen = new Set();
  const screens = list(r.screens, 6, (screen) => {
    const title = str(screen?.title, 30);
    let id = slug(screen?.id || title);
    if (!title || !id || seen.has(id)) return null;
    seen.add(id);
    return { id, title, icon: icon(screen?.icon), tab: screen?.tab !== false, purpose: str(screen?.purpose, 160), blocks: list(screen?.blocks, 8, normalizeBlock) };
  });
  // At most five tabs fit a phone's bottom bar.
  let tabs = 0;
  for (const screen of screens) if (screen.tab && ++tabs > 5) screen.tab = false;
  return {
    kind: "app",
    version: 1,
    app: { name: str(r.app?.name, 40) || "Your app", tagline: str(r.app?.tagline, 100), audience: str(r.app?.audience, 160) },
    style: { accent: oneOf(r.style?.accent, ACCENTS, "violet"), theme: oneOf(r.style?.theme, ["light", "dark"], "light"), corners: oneOf(r.style?.corners, ["soft", "sharp"], "soft") },
    screens: screens.length ? screens : [{ id: "home", title: "Home", icon: "Home", tab: true, purpose: "", blocks: [{ type: "header", title: str(r.app?.name, 40) || "Home", subtitle: "" }] }],
  };
}

export function normalizeAppBrief(raw = {}) {
  return { name: str(raw.name, 40), offer: str(raw.offer, 1200), audience: str(raw.audience, 300), features: str(raw.features, 600), style: str(raw.style, 300) };
}

const APP_SHAPE = `{
  "app": { "name": "", "tagline": "", "audience": "" },
  "style": { "accent": "${ACCENTS.join(" | ")}", "theme": "light | dark", "corners": "soft | sharp" },
  "screens": [{ "id": "kebab-id", "title": "", "icon": "icon name", "tab": true, "purpose": "one sentence", "blocks": [ block ] }]
}
A block is one of:
{ "type": "header", "title": "", "subtitle": "" }
{ "type": "hero", "title": "", "body": "", "cta": "" }
{ "type": "search", "placeholder": "" }
{ "type": "chips", "items": [""] }
{ "type": "stats", "items": [{ "label": "", "value": "" }] }
{ "type": "cards", "title": "", "items": [{ "title": "", "subtitle": "", "meta": "", "icon": "" }] }
{ "type": "list", "title": "", "items": [{ "title": "", "subtitle": "", "meta": "", "icon": "" }] }
{ "type": "form", "fields": [{ "label": "", "type": "${FIELD_TYPES.join(" | ")}" }], "submit": "" }
{ "type": "text", "body": "" }
{ "type": "button", "label": "", "variant": "primary | secondary" }
{ "type": "profile", "name": "", "subtitle": "", "rows": [""] }`;

export const APP_RULES = `You design the screens of a mobile app as a JSON plan. Reply with JSON only, in exactly this shape:
${APP_SHAPE}
Icon names: ${APP_ICONS.join(", ")}.

Rules:
- 4 to 6 screens that cover the app's main flow (for example: home, browse or search, detail, an action like booking or checkout, profile). Mark the 3 to 5 main destinations "tab": true; detail and flow screens "tab": false.
- Each screen has 3 to 6 blocks and starts with a "header" block. Pick blocks that suit the screen; do not repeat the same block type more than twice per screen.
- This is a design mockup: fill lists, cards and stats with short, realistic sample content that fits the app. Never use real brand, company or person names.
- Copy is plain and specific: short titles, one-line subtitles. No buzzwords (seamless, elevate, unlock, revolutionary, empower).
- Pick accent, theme and corners to suit the app and any style the user asked for.`;

// ---------- System architecture ----------

export const NODE_TYPES = ["client", "cdn", "gateway", "auth", "service", "worker", "queue", "cache", "database", "storage", "search", "external", "monitoring"];
export const LAYERS = ["clients", "edge", "services", "data", "external"];
const LAYER_OF = { client: "clients", cdn: "edge", gateway: "edge", auth: "services", service: "services", worker: "services", monitoring: "services", queue: "data", cache: "data", database: "data", storage: "data", search: "data", external: "external" };

/** A complete, safe architecture plan from anything. Edges to unknown nodes are dropped. */
export function normalizeArch(raw = {}) {
  const r = raw && typeof raw === "object" ? raw : {};
  const ids = new Set();
  const nodes = list(r.nodes, 18, (node) => {
    const label = str(node?.label, 40);
    const id = slug(node?.id || label);
    if (!label || !id || ids.has(id)) return null;
    ids.add(id);
    const type = oneOf(node?.type, NODE_TYPES, "service");
    return { id, label, type, layer: oneOf(node?.layer, LAYERS, LAYER_OF[type]), tech: str(node?.tech, 40), description: str(node?.description, 220) };
  });
  const pairs = new Set();
  const edges = list(r.edges, 32, (edge) => {
    const from = slug(edge?.from);
    const to = slug(edge?.to);
    if (!ids.has(from) || !ids.has(to) || from === to || pairs.has(`${from}>${to}`)) return null;
    pairs.add(`${from}>${to}`);
    return { from, to, label: str(edge?.label, 36), kind: oneOf(edge?.kind, ["sync", "async"], "sync") };
  });
  return {
    kind: "architecture",
    version: 1,
    system: { name: str(r.system?.name, 60) || "Your system", summary: str(r.system?.summary, 400) },
    style: { accent: oneOf(r.style?.accent, ACCENTS, "blue") },
    nodes,
    edges,
    notes: list(r.notes, 6, (note) => str(note?.title, 60) && { title: str(note.title, 60), body: str(note?.body, 400) }),
  };
}

export function normalizeArchBrief(raw = {}) {
  return { name: str(raw.name, 60), offer: str(raw.offer, 1200), scale: str(raw.scale, 300), stack: str(raw.stack, 300), integrations: str(raw.integrations, 400), constraints: str(raw.constraints, 400) };
}

const ARCH_SHAPE = `{
  "system": { "name": "", "summary": "two or three sentences" },
  "style": { "accent": "${ACCENTS.join(" | ")}" },
  "nodes": [{ "id": "kebab-id", "label": "", "type": "${NODE_TYPES.join(" | ")}", "layer": "${LAYERS.join(" | ")}", "tech": "", "description": "one or two sentences" }],
  "edges": [{ "from": "node id", "to": "node id", "label": "what flows, 2-4 words", "kind": "sync | async" }],
  "notes": [{ "title": "", "body": "" }]
}`;

export const ARCH_RULES = `You design the system architecture of a software product as a JSON plan. Reply with JSON only, in exactly this shape:
${ARCH_SHAPE}

Rules:
- 6 to 14 nodes. Include only parts the product needs at the scale the user described; a small product gets a small system. Do not add microservices, queues or caches without a reason you could state in the notes.
- Layers run left to right: clients (apps, browsers), edge (CDN, gateway, load balancer), services (APIs, auth, workers), data (databases, caches, queues, storage, search), external (third-party APIs the user named or clearly needs, like payments or email).
- Use the user's preferred technologies when given; otherwise pick common, well-supported ones and name them in "tech".
- Every node has at least one edge. Edges point in the direction of the request or message. Use "async" for queues, events and webhooks.
- 3 to 5 notes: key decisions and trade-offs (why this database, how it scales, where it could fail, security). Plain and specific, no buzzwords.`;
