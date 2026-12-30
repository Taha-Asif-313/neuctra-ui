import fs from "node:fs";
import path from "node:path";
import { parse } from "@babel/parser";
import babelTraverse from "@babel/traverse";
import fontData from "next/dist/compiled/@next/font/dist/google/font-data.json";
import gallery from "@/lib/gallery/items";
import { FROM_BLOCKS } from "@/lib/studio/library-items";

// Build time only: turns a gallery template and the kits it imports into one Studio section, so
// a finished page can be edited, saved and handed to an assistant like any other. Unused kit
// code is left out. A template that cannot be turned fails the build instead of opening broken.

const traverse = babelTraverse.default ?? babelTraverse;
const REACT = new Set(["useState", "useEffect", "useRef", "useMemo", "useCallback", "useId", "Fragment", "createContext", "useContext", "useSyncExternalStore", "useLayoutEffect", "useReducer"]); // what lib/studio/html.js provides
const MAX_CODE = 80_000; // the server cuts longer code
// Studio shows a mobile app one screen at a time, so its phones come from another file.
const PHONE_KIT = "components/gallery/templates/phoneKit.js";
const APP_SHELL = "components/studio/app/appShell.js";
const read = (file) => fs.readFileSync(path.join(process.cwd(), file), "utf8");

export const pageItems = gallery.items.filter((item) => item.area === "templates" && !FROM_BLOCKS[item.id]);

function fileOf(from, target) {
  const file = `${target.startsWith("@/") ? target.slice(2) : path.posix.join(path.posix.dirname(from), target)}.js`;
  if (!fs.existsSync(path.join(process.cwd(), file))) throw new Error(`${from}: no file for "${target}"`);
  return file;
}

/** A next/font call as plain CSS: its Google address, and the object the template expects. */
function fontOf(call) {
  const family = call.callee.name.replaceAll("_", " ");
  const options = Object.fromEntries((call.arguments[0]?.properties ?? []).map(({ key, value }) => [key.name, value.elements ? value.elements.map((item) => item.value) : value.value]));
  const { axes } = fontData[family];
  const range = axes?.find(({ tag }) => tag === "wght");
  const weights = options.weight ? [options.weight].flat() : range ? [`${range.min}..${range.max}`] : ["400"];
  const italic = [options.style ?? []].flat().includes("italic");
  const list = italic ? [0, 1].flatMap((slant) => weights.map((weight) => `${slant},${weight}`)) : weights;
  const slug = family.toLowerCase().replaceAll(" ", "-");
  const stack = `"${family}", ${/serif|bodoni|cormorant|gloock/i.test(family) ? "serif" : "sans-serif"}`;
  return {
    query: `family=${family.replaceAll(" ", "+")}:${italic ? "ital," : ""}wght@${list.join(";")}`,
    css: `.page-font-${slug}{font-family:${stack}}${options.variable ? `.page-var-${slug}{${options.variable}:${stack}}` : ""}`,
    code: `{ className: "page-font-${slug}", variable: "page-var-${slug}", style: { fontFamily: '${stack}' } }`,
  };
}

/** The template's screens, as its SCREENS ([id, name]) and TABS ([id, name, Icon]) list them. */
function screensOf({ ast, scope }) {
  const rows = (name) => ast.program.body.flatMap((node) => node.declarations ?? []).find(({ id }) => id.name === name).init.elements.map(({ elements }) => elements);
  const tabs = new Map(rows("TABS").map(([id, name, icon]) => [id.value, { name: name.value, icon: scope.bindings[icon.name].path.node.imported.name }]));
  // The tab bar follows the screens' order, so screens with a tab stand in the order of TABS.
  const order = [...tabs.keys()];
  const names = new Map(rows("SCREENS").map(([id, name]) => [id.value, name.value]));
  return [...names.keys()].map((id) => (tabs.has(id) ? order.shift() : id)).map((id) => ({ id, name: names.get(id), icon: "Circle", inNav: tabs.has(id), ...tabs.get(id) }));
}

function loadModules(...entries) {
  const modules = new Map();
  entries.forEach(function load(file) {
    if (modules.has(file)) return;
    const code = read(file);
    const mod = { file, code, ast: parse(code, { sourceType: "module", plugins: ["jsx"] }), scope: null };
    modules.set(file, mod);
    traverse(mod.ast, { Program(program) { mod.scope = program.scope; program.stop(); } });
    for (const node of mod.ast.program.body) if (node.type === "ImportDeclaration" && /^(\.|@\/)/.test(node.source.value)) load(fileOf(file, node.source.value));
    modules.delete(file);
    modules.set(file, mod); // after what it imports
  });
  return [...modules.values()];
}

export function buildPage(item) {
  const app = item.group === "Mobile apps";
  const modules = loadModules(...(app ? [APP_SHELL] : []), item.src);
  const entry = modules.at(-1);
  const everything = modules.map(({ code }) => code).join("\n");
  const photos = new Set(fs.readdirSync(path.join(process.cwd(), "public/gallery/photos")).filter((file) => file.endsWith(".webp")).map((file) => file.slice(0, -5)));
  const uses = { ui: new Set(), icons: new Set(), motion: new Set() };
  const library = { "@neuctra/ui": uses.ui, "lucide-react": uses.icons, "framer-motion": uses.motion };

  // Names the page provides come first; then the template's own; a kit's name gives way.
  const taken = new Set();
  const isImport = (binding) => binding.path.parentPath?.isImportDeclaration();
  for (const { scope } of modules) for (const binding of Object.values(scope.bindings)) if (isImport(binding) && !/^(\.|@\/|next)/.test(binding.path.parent.source.value)) taken.add(binding.identifier.name);
  for (const mod of [entry, ...modules.slice(0, -1)]) {
    mod.names = new Map();
    for (const [name, binding] of Object.entries(mod.scope.bindings)) {
      if (isImport(binding)) continue;
      let next = name;
      for (let n = 2; taken.has(next); n++) next = new RegExp(`\\b${name}${n}\\b`).test(everything) ? name : `${name}${n}`;
      taken.add(next);
      mod.names.set(name, next);
    }
    const main = mod.ast.program.body.find((node) => node.type === "ExportDefaultDeclaration")?.declaration;
    mod.main = main && (main.id?.name ?? main.name);
  }

  // Shares a photo's full address, so the editor shows it as a photo that can be changed.
  const fullPhotos = !/\/gallery\/photos\/[^`]*\}-[a-z]+\.webp`/.test(everything);
  const statements = [];
  const fonts = [];
  for (const mod of modules) {
    const edits = [];
    const refs = []; // [position, final name or library use]
    for (const binding of Object.values(mod.scope.bindings)) {
      const local = binding.identifier.name;
      let final = mod.names.get(local);
      let use = null;
      if (isImport(binding)) {
        const from = binding.path.parent.source.value;
        const imported = binding.path.node.imported?.name;
        if (/^(\.|@\/)/.test(from)) {
          const source = fileOf(mod.file, from);
          const target = modules.find(({ file }) => file === (app && source === PHONE_KIT && imported === "Phones" ? APP_SHELL : source));
          final = target.names.get(imported ?? target.main);
          if (!final) throw new Error(`${mod.file}: ${from} has no ${imported ?? "default"}`);
        } else if (from === "react") {
          if (!REACT.has(imported)) throw new Error(`${mod.file}: Studio cannot provide ${imported} from react`);
        } else if (library[from]) use = [library[from], imported === local ? local : `${imported} as ${local}`];
        else if (from !== "next/font/google") throw new Error(`${mod.file}: Studio cannot provide "${from}"`);
      }
      const nodes = [...(isImport(binding) ? [] : [binding.identifier]), ...binding.referencePaths.map((ref) => ref.node), ...binding.constantViolations.map((ref) => ref.node.left ?? ref.node.argument).filter((node) => node?.name === local)];
      for (const node of nodes) {
        refs.push([node.start, use ?? final]);
        if (!final || final === local) continue;
        edits.push([node.start, node.end, final, local]);
      }
      // A changed name must not land on a local one inside the function that uses it.
      if (final && final !== local) for (const ref of binding.referencePaths) if (ref.scope.getBinding(final) && ref.scope.getBinding(final) !== binding) throw new Error(`${mod.file}: ${final} is used twice`);
    }
    const shorthand = new Set();
    traverse(mod.ast, {
      ObjectProperty({ node }) { if (node.shorthand) shorthand.add(node.start); },
      StringLiteral({ node, parent }) {
        if (fullPhotos && node.value.includes("-") && photos.has(node.value) && parent.key !== node) edits.push([node.start, node.end, `"/gallery/photos/${node.value}.webp"`]);
      },
      TemplateLiteral({ node }) {
        if (node.quasis.length !== 2 || node.quasis[0].value.raw !== "/gallery/photos/" || node.quasis[1].value.raw !== ".webp") return;
        edits.push([node.start, node.expressions[0].start, "photoSrc("], [node.expressions[0].end, node.end, ")"]);
        refs.push([node.start, "photoSrc"]);
      },
      CallExpression({ node, parent }) {
        const binding = mod.scope.getBinding(node.callee.name);
        if (!binding || !isImport(binding) || binding.path.parent.source.value !== "next/font/google") return;
        const font = { ...fontOf(node), name: mod.names.get(parent.id.name) };
        fonts.push(font);
        edits.push([node.start, node.end, font.code]);
      },
    });
    let line = 0;
    for (const outer of mod.ast.program.body) {
      const before = (outer.leadingComments ?? []).filter((comment) => comment.loc.start.line > line).map((comment) => mod.code.slice(comment.start, comment.end));
      line = outer.loc.end.line;
      if (outer.type === "ImportDeclaration" || outer.type === "ExportNamedDeclaration" && !outer.declaration) continue;
      const node = outer.declaration ?? outer;
      if (node.type === "Identifier") continue; // export default Name
      const declares = node.type === "VariableDeclaration" ? node.declarations.flatMap(({ id }) => (id.type === "Identifier" ? [id.name] : Object.values(mod.scope.bindings).filter(({ identifier }) => identifier.start >= id.start && identifier.end <= id.end).map(({ identifier }) => identifier.name))) : node.id ? [node.id.name] : null;
      if (!declares) throw new Error(`${mod.file}: cannot move a ${node.type}`);
      let code = mod.code.slice(node.start, node.end);
      const inside = ([start]) => start >= node.start && start < node.end;
      for (const [start, end, text, local] of edits.filter(inside).sort((a, b) => b[0] - a[0])) code = code.slice(0, start - node.start) + (local && shorthand.has(start) ? `${local}: ${text}` : text) + code.slice(end - node.start);
      const comments = before.filter((comment) => comment !== '"use client"');
      statements.push({ names: declares.map((name) => mod.names.get(name)), refs: refs.filter(inside).map(([, use]) => use).filter(Boolean), code: [...comments, code].join("\n") });
    }
  }

  // Only what the page reaches from its main component.
  const byName = new Map(statements.flatMap((statement) => statement.names.map((name) => [name, statement])));
  const kept = new Set();
  const main = entry.names.get(entry.main);
  const provider = app && modules.find(({ file }) => file === APP_SHELL).names.get("AppScreens");
  const wanted = [main, ...(app ? [provider] : [])];
  let usesPhotos = false;
  while (wanted.length) {
    const statement = byName.get(wanted.pop());
    if (!statement || kept.has(statement)) continue;
    kept.add(statement);
    for (const ref of statement.refs) {
      if (ref === "photoSrc") usesPhotos = true;
      else if (Array.isArray(ref)) ref[0].add(ref[1]);
      else wanted.push(ref);
    }
  }
  const used = fonts.filter(({ name }) => kept.has(byName.get(name)));
  const code = [
    usesPhotos && "/** A photo's address, from its full address or from the name of a Neuctra UI sample photo. */\nconst photoSrc = (name) => (/^(\\/|https?:)/.test(name) ? name : `/gallery/photos/${name}.webp`);",
    ...statements.filter((statement) => kept.has(statement)).map((statement) => statement.code),
    `function Section(${app ? "{ app }" : ""}) {\n  return (\n    <>\n      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?${used.map(({ query }) => query).join("&")}&display=swap" />\n      <style>{\`${used.map(({ css }) => css).join("")}\`}</style>\n      ${app ? `<${provider}.Provider value={app}><${main} /></${provider}.Provider>` : `<${main} />`}\n    </>\n  );\n}`,
  ].filter(Boolean).join("\n\n");
  if (code.length > MAX_CODE) throw new Error(`${item.id}: ${code.length} characters, Studio keeps ${MAX_CODE}`);
  parse(`function page() {\n${code}\n}`, { plugins: ["jsx"] }); // throws if a name is declared twice
  return { id: item.id, type: "section", title: item.title, description: item.description, ...(app && { screens: screensOf(entry) }), code, uses: { ui: [...uses.ui].sort(), icons: [...uses.icons].sort(), motion: [...uses.motion].sort() } };
}
