// The editing half of the Studio preview, added only to the preview page and never to a
// download. Plain browser JS as text, like LOADER in html.js, which it runs inside.
//
// In:  studio-update { data, css, theme }, studio-ui { mode, selected, zoom, drop },
//      studio-fields { id }, studio-edit { id, code, index, value }, studio-goto { id },
//      studio-scroll { by } or { id },
//      studio-words { token, code }, studio-fill { token, code, words } (answered with the same type and token),
//      studio-check { token, code, uses } (answers with the error, if the section fails)
// Out: studio-ready, studio-layout, studio-select, studio-action, studio-insert,
//      studio-fields, studio-code, studio-screen (plus studio-error from html.js)

export const LIVE = String.raw`
const send = (type, body) => window.parent.postMessage({ type, ...body }, "*");

// ---------- Words, links, photos and prices inside a section's code ----------

const ATTRS = ["alt", "title", "label", "placeholder", "description", "text", "src", "href", "heading", "subtitle", "helperText", "caption", "emptyMessage", "filename", "period"];
const SKIP_KEYS = ["id", "value", "variant", "className", "span", "type", "size", "icon", "tone", "status", "position", "align", "date", "due", "key", "color", "path", "d"];
const NUMBERS = ["price", "was", "month", "year", "amount", "stock"];
const TAG_NAMES = { h1: "Heading", h2: "Heading", h3: "Small heading", h4: "Small heading", p: "Text", a: "Link text", Button: "Button", button: "Button", li: "List item", figcaption: "Caption", blockquote: "Quote", label: "Label" };
const isPhoto = (value) => /\.(webp|png|jpe?g|svg|avif|gif)(\?.*)?$/i.test(value);
const isLink = (value) => /^(https?:|mailto:|tel:|#)/.test(value);
const looksLikeCode = (value) => !isPhoto(value) && !isLink(value) && ((/^[a-z0-9:\-\/\[\]._%\s]+$/.test(value) && value.split(/\s+/).every((word) => /[-:]/.test(word))) || /^[Mm][\d.\s,-]/.test(value));
const labelOf = (name) => (/^\d/.test(name) ? "Text" : String(name)).replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());

// all: also the few words the editing panel leaves out, for when a whole block gets new ones.
// only: the name of one screen of a template's app. Its own words come first, then the data it shows.
function readFields(code, all = false, only = "") {
  let found = [];
  const strings = [];
  const keys = [];
  Babel.transform("function __section() {\n" + code + "\n}", {
    code: false,
    parserOpts: { plugins: ["jsx"] },
    plugins: [() => ({ visitor: { Program(program) {
      program.traverse({
        JSXText({ node, parent }) {
          const raw = node.extra.raw;
          const text = raw.trim();
          if (!/[\p{L}\p{N}]/u.test(text)) return;
          const start = node.start + raw.indexOf(text);
          const tag = parent.openingElement?.name?.name;
          found.push({ mode: "text", label: TAG_NAMES[tag] || "Text", value: node.value.trim().replace(/\s+/g, " "), at: [[start, start + text.length, "text"]] });
        },
        StringLiteral(path) {
          const { node, parent } = path;
          const attribute = path.findParent((p) => p.isJSXAttribute());
          const name = attribute?.node.name.name;
          if (attribute && name === "className") return;
          const how = parent === attribute?.node ? "attribute" : "string";
          strings.push({ value: node.value, at: [node.start, node.end, how] });
          if (!node.value.trim() || looksLikeCode(node.value)) return;
          const extra = all && (attribute ? (name === "aria-label" && /\d/.test(node.value)) || (["defaultValue", "options"].includes(name) && /[A-Z]/.test(node.value)) : parent.type === "VariableDeclarator" && /[A-Z]/.test(node.value));
          if (attribute && !ATTRS.includes(name) && !extra) return;
          let label = attribute ? name : "";
          // ["/photo.webp", "what it shows"]
          if (parent.type === "ArrayExpression" && parent.elements[1] === node && isPhoto(parent.elements[0]?.value || "")) label = "alt";
          if (path.parentPath.isObjectProperty()) {
            if (parent.value !== node) return;
            const key = parent.key.name || parent.key.value;
            if (SKIP_KEYS.includes(key)) return;
            label = label || key;
          } else if (path.parentPath.isConditionalExpression() || path.parentPath.isLogicalExpression()) {
            if (parent.test === node || !path.findParent((p) => p.isJSXExpressionContainer())) return;
          } else if (!extra && !path.parentPath.isArrayExpression() && how !== "attribute" && !path.parentPath.isJSXExpressionContainer()) return;
          // useState(["..."]) and the like are state, not words on the page.
          if (!attribute && path.findParent((p) => p.isCallExpression() && /^use[A-Z]/.test(p.node.callee.name || "") )) return;
          found.push({ mode: "string", label: labelOf(label || "text"), value: node.value, at: [[node.start, node.end, how]] });
        },
        NumericLiteral(path) {
          const { node, parent } = path;
          const key = parent.type === "ObjectProperty" && parent.value === node && parent.key.name;
          const attribute = parent.type === "JSXExpressionContainer" && path.parentPath.parent;
          const shown = attribute?.type === "JSXAttribute" && attribute.name.name === "value" && ["Price", "Progress", "Stat"].includes(path.parentPath.parentPath.parent.name.name);
          if (shown || NUMBERS.includes(key)) found.push({ mode: "number", label: labelOf(key || "Number"), value: String(node.value), at: [[node.start, node.end, "number"]] });
        },
        ObjectProperty({ node }) {
          if (node.key.type === "Identifier" && !node.computed && !node.shorthand) keys.push({ value: node.key.name, at: [node.key.start, node.key.end, "string"] });
        },
      });
    } } })],
  });
  const place = (item) => item.at[0][0];
  found.sort((a, b) => place(a) - place(b));
  if (only) {
    const spans = reach(code, only);
    const spanOf = (item) => spans.findIndex(([start, end]) => place(item) >= start && place(item) < end);
    found = found.filter((item) => spanOf(item) >= 0).sort((a, b) => Math.min(spanOf(a), 1) - Math.min(spanOf(b), 1));
  }
  const fields = [];
  for (const item of found) {
    // The same word used as data in several places (a filter and its button) changes everywhere at once.
    if (item.mode === "string") {
      if (fields.some((field) => field.mode === "string" && field.value === item.value)) continue;
      item.at = [...strings, ...keys].filter((other) => other.value === item.value).map((other) => other.at);
    }
    const kind = item.mode === "number" ? "number" : isPhoto(item.value) || item.label === "Src" ? "photo" : isLink(item.value) || item.label === "Href" ? "link" : "text";
    fields.push({ ...item, kind, label: kind === "photo" ? "Photo" : kind === "link" ? "Link" : item.label === "Alt" ? "Photo description" : item.label });
  }
  return fields;
}

/** Where a screen's code is: [start, end] of its component, then of everything it uses. */
function reach(code, screen) {
  const declared = new Map(); // name → its statement
  const spans = [];
  Babel.transform("function __section() {\n" + code + "\n}", {
    code: false,
    parserOpts: { plugins: ["jsx"] },
    plugins: [() => ({ visitor: { Program(program) {
      for (const path of program.get("body.0.body.body")) for (const name of Object.keys(path.getOuterBindingIdentifiers())) declared.set(name, path);
      const pages = declared.get("PAGES").node.declarations[0].init.properties;
      const entry = pages.find(({ key }) => (key.name || key.value) === screen);
      const queue = [entry.value.name];
      const seen = new Set(["PAGES", ...pages.map(({ value }) => value.name).filter((name) => name !== entry.value.name)]);
      for (const name of queue) {
        if (seen.has(name) || !declared.has(name)) continue;
        seen.add(name);
        const path = declared.get(name);
        spans.push([path.node.start, path.node.end]);
        path.traverse({ "Identifier|JSXIdentifier"({ node }) { queue.push(node.name); } });
      }
    } } })],
  });
  return spans;
}

const PREFIX = "function __section() {\n".length;
const escapeText = (text) => text.replace(/[&<>{}]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "{": "&#123;", "}": "&#125;" })[c]);
const writesOf = (value) => {
  const write = { text: escapeText(value), string: JSON.stringify(value), attribute: "{" + JSON.stringify(value) + "}", number: String(Number(value) || 0) };
  // An emptied JSX text would shift the others, so it keeps an empty expression.
  if (!value) write.text = '{""}';
  return write;
};
/** edits: [[field, value]], all read from this same code. */
function writeFields(code, edits) {
  const places = edits.flatMap(([field, value]) => field.at.map(([start, end, how]) => [start, end, writesOf(value)[how]]));
  let next = code;
  for (const [start, end, text] of places.sort((a, b) => b[0] - a[0])) next = next.slice(0, start - PREFIX) + text + next.slice(end - PREFIX);
  return next;
}

// What the AI may rewrite: not photos or their descriptions, which it cannot see, nor colours or the link to the top.
const aiFields = (code) => readFields(code, true).filter((field) => field.kind !== "photo" && field.label !== "Photo description" && !/^#(top|[0-9a-f]{3}|[0-9a-f]{6})?$/i.test(field.value));
function fillWords(code, words) {
  const fields = aiFields(code);
  const edits = Object.entries(words).map(([index, value]) => [fields[index], value]);
  if (edits.some(([field, value]) => !field || (field.mode === "number" && !(value.trim() && Number.isFinite(Number(value)))))) throw new Error("Words that do not fit");
  const next = writeFields(code, edits);
  readFields(next); // throws if the result is not valid code
  return next;
}

/** Runs a section out of sight. Returns what went wrong, or "". */
async function checkSection(section) {
  let problem = "";
  const fail = (error) => { problem = problem || String(error && error.message || error).slice(0, 300); };
  class Catch extends React.Component {
    constructor(props) { super(props); this.state = { failed: false }; }
    static getDerivedStateFromError() { return { failed: true }; }
    componentDidCatch(error) { fail(error); }
    render() { return this.state.failed ? null : this.props.children; }
  }
  const root = createRoot(document.createElement("div"));
  try {
    root.render(h(Catch, null, h(build(section), { go() {} })));
    await new Promise((done) => setTimeout(done, 300)); // its effects run too
  } catch (error) {
    fail(error);
  }
  root.unmount();
  return problem;
}

// ---------- The editing frame around each section ----------

Object.assign(ui, { mode: "edit", selected: null, zoom: 1, drop: null });
const css = document.createElement("style");
css.textContent = "[data-part]{position:relative}"
  + ".st-edit [data-part]{cursor:pointer}"
  + ".st-edit [data-part]:hover::after,.st-edit [data-part][data-on]::after{content:'';position:absolute;inset:0;border:calc(2px*var(--st-zoom)) dashed var(--primary);pointer-events:none;z-index:9998}"
  + ".st-edit [data-part][data-on]::after{border-style:solid}"
  + ".st-edit [data-part]:not([data-screen]){min-height:calc(24px*var(--st-zoom))}"
  + "[data-scroll] [data-screen]{display:flex;flex-direction:column;flex:1;min-height:0}"
  + ".st-bar{position:absolute;top:0;right:0;z-index:9999;display:none;gap:2px;padding:4px;zoom:var(--st-zoom);background:#18181b;border-radius:0 0 0 10px;font:500 12px system-ui}"
  + ".st-bar button{display:grid;place-items:center;width:32px;height:32px;color:#fff;border-radius:7px;background:none;border:0;cursor:pointer}.st-bar button:hover,.st-bar button:focus-visible{background:#3f3f46}"
  + ".st-edit [data-part][data-on]>.st-bar{display:flex}"
  + ".st-add{position:absolute;left:50%;bottom:0;z-index:9999;display:none;transform:translate(-50%,50%);width:34px;height:34px;zoom:var(--st-zoom);place-items:center;border:0;border-radius:99px;background:var(--primary);color:var(--primary-foreground);cursor:pointer}"
  + ".st-edit [data-part][data-on]>.st-add{display:grid}"
  + ".st-drop{height:calc(6px*var(--st-zoom));background:var(--primary);border-radius:99px;margin:calc(4px*var(--st-zoom)) 12px}"
  + ".st-empty{display:grid;place-items:center;align-content:center;gap:12px;min-height:60vh;margin:24px;border:2px dashed var(--border);border-radius:24px;text-align:center;color:var(--secondary)}";
document.head.append(css);

const partNode = (id) => document.querySelector('[data-part="' + CSS.escape(id) + '"]');
const inTool = (target) => target.closest?.(".st-bar,.st-add,.st-empty button");
const inTabs = (target) => target.closest?.("[data-tabs]");

Frame = function Frame({ part, screen, children }) {
  const act = (action) => () => send("studio-action", { id: part.id, action });
  const tool = (action, icon, label) => h("button", { type: "button", title: label, "aria-label": label + ": " + part.name, onClick: act(action) }, h(Icon(icon), { size: 16 }));
  return h("div", { "data-part": part.id, "data-screen": screen ? "" : undefined, "data-on": ui.selected === part.id ? "" : undefined },
    children,
    h("div", { className: "st-bar" },
      tool("up", "ArrowUp", "Move up"), tool("down", "ArrowDown", "Move down"), !part.inner && tool("duplicate", "Copy", "Duplicate"), tool("remove", "Trash2", "Delete")),
    h("button", { type: "button", className: "st-add", title: "Add below", "aria-label": "Add below " + part.name, onClick: () => send("studio-insert", { after: part.id }) }, h(Icons.Plus, { size: 18 })));
};
DropLine = () => h("div", { className: "st-drop", "aria-hidden": true });
Empty = () => h("div", { className: "st-empty" }, h("p", null, "Drag a section here, or pick one from the list."), h(N.Button, { onClick: () => send("studio-insert", { after: null }) }, "Add the first section"));

let layoutQueued = false;
function sendLayout() {
  if (layoutQueued) return;
  layoutQueued = true;
  requestAnimationFrame(() => {
    layoutQueued = false;
    send("studio-layout", { parts: [...document.querySelectorAll("[data-part]")].map((node) => { const box = node.getBoundingClientRect(); return [box.top, box.bottom]; }) });
  });
}
new ResizeObserver(sendLayout).observe(document.getElementById("root"));
window.addEventListener("scroll", sendLayout, true);

// While editing, a click picks the section (and the words under the pointer) instead of using the page.
const stop = (event) => {
  if (ui.mode !== "edit" || inTool(event.target) || inTabs(event.target)) return;
  event.preventDefault();
  event.stopPropagation();
  if (event.type !== "click") return;
  const node = event.target.closest?.("[data-part]");
  if (!node) return;
  const photo = event.target.closest("img")?.getAttribute("src");
  const words = event.target.textContent.trim().replace(/\s+/g, " ");
  send("studio-select", { id: node.dataset.part, words: photo || (words.length < 400 ? words : "") });
};
for (const type of ["click", "mousedown", "pointerdown", "submit"]) document.addEventListener(type, stop, true);
// Links to a part of the page do not work by themselves in a frame made from text.
document.addEventListener("click", (event) => {
  const id = event.target.closest?.('a[href^="#"]')?.getAttribute("href").slice(1);
  if (ui.mode === "edit" || id === undefined || event.defaultPrevented) return;
  event.preventDefault();
  if (!id || id === "top") window.scrollTo({ top: 0, behavior: "smooth" });
  else document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
});
document.addEventListener("keydown", (event) => {
  if (ui.mode === "edit" && event.key === "Escape") send("studio-select", { id: null });
});

const scroller = () => document.querySelector("[data-scroll]") || document.querySelector("main[data-app]") || document.scrollingElement;
const paint = () => {
  document.documentElement.classList.toggle("st-edit", ui.mode === "edit");
  document.documentElement.style.setProperty("--st-zoom", ui.zoom);
};
paint();

window.addEventListener("message", (event) => {
  if (event.source !== window.parent) return;
  const { type, ...body } = event.data ?? {};
  if (type === "studio-update") {
    data = body.data;
    document.documentElement.className = body.theme + (ui.mode === "edit" ? " st-edit" : "");
    const sheet = document.getElementById("studio-style");
    if (sheet.textContent !== body.css) sheet.textContent = body.css;
    rerender();
  } else if (type === "studio-ui") {
    const moved = body.selected && body.selected !== ui.selected;
    Object.assign(ui, body);
    paint();
    rerender();
    if (moved) requestAnimationFrame(() => { const box = partNode(ui.selected)?.getBoundingClientRect(); if (box && (box.bottom < 80 || box.top > innerHeight - 80)) partNode(ui.selected).scrollIntoView({ behavior: "smooth", block: "center" }); });
  } else if (type === "studio-fields" || type === "studio-edit") {
    try {
      const code = body.code;
      if (type === "studio-fields") return send(type, { id: body.id, code, fields: readFields(code, false, body.only).map(({ at, mode, ...field }) => field) });
      const field = readFields(code, false, body.only)[body.index];
      if (field) send("studio-code", { id: body.id, index: body.index, code: writeFields(code, [[field, body.value]]) });
    } catch {
      send("studio-fields", { id: body.id, code: body.code, fields: [] });
    }
  } else if (type === "studio-words" || type === "studio-fill") {
    const { token, code } = body;
    try {
      send(type, type === "studio-words" ? { token, words: aiFields(code).map((field) => field.value) } : { token, code: fillWords(code, body.words) });
    } catch {
      send(type, { token });
    }
  } else if (type === "studio-check") checkSection(body).then((error) => send(type, { token: body.token, error }));
  else if (type === "studio-goto") goTo(body.id);
  else if (type === "studio-scroll") scroller().scrollBy(0, body.by);
});
`;
