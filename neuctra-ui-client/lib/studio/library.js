import fs from "node:fs";
import path from "node:path";
import { photosIn } from "./templates";
import { ELEMENTS, LIBRARY_ITEMS, SCREENS, STARTERS } from "./library-items";

// Build time only: turns the site's own component files into Studio sections, in the same
// shape the AI's sections have ({ code, uses }), so both are edited and exported alike.

const HOOKS = new Set(["useState", "useEffect", "useRef", "useMemo", "useCallback", "useId", "Fragment"]); // what lib/studio/html.js provides
const MAX_CODE = 16_000; // the server cuts longer code

/** Fails the build when a file could not run in the preview, instead of shipping a broken item. */
export function toSection(source, name) {
  const uses = { ui: [], icons: [] };
  let code = source.replace(/^\s*"use client";/, "").trim();
  // Only the imports at the top: sample text further down may look like one.
  for (let match; (match = code.match(/^import\s*\{([^}]*)\}\s*from\s*"([^"]+)";?\s*/)); code = code.slice(match[0].length)) {
    const [, names, from] = match;
    const list = names.split(",").map((part) => part.trim()).filter(Boolean);
    if (list.some((part) => part.includes(" as "))) throw new Error(`${name}: import without "as"`);
    if (from === "@neuctra/ui") uses.ui.push(...list);
    else if (from === "lucide-react") uses.icons.push(...list);
    else if (from !== "react" || list.some((hook) => !HOOKS.has(hook))) throw new Error(`${name}: Studio cannot provide "${from}" (${list})`);
  }
  code = code.replace(/export (?:default )?function \w+\(/, "function Section(").trim();
  if (code.startsWith("import ") || !code.includes("function Section(")) throw new Error(`${name}: not a single self-contained component`);
  if (code.length > MAX_CODE) throw new Error(`${name}: ${code.length} characters, Studio keeps ${MAX_CODE}`);
  const used = (id) => new RegExp(`\\b${id}\\b`).test(code);
  return { code, uses: { ui: uses.ui.filter(used), icons: uses.icons.filter(used) } };
}

export function buildLibrary() {
  const read = (file) => fs.readFileSync(path.join(process.cwd(), file), "utf8");
  const [head, ...parts] = read("components/studio/builder/elements.js").split(/^(?=export function )/m);
  const imports = head.replace(/^\/\/.*$/gm, "");
  const elements = ELEMENTS.map(([fn, title, icon, group]) => {
    const source = parts.find((part) => part.startsWith(`export function ${fn}(`));
    if (!source) throw new Error(`elements.js has no ${fn}`);
    return { id: `element-${fn}`, type: "component", group, title, icon, ...toSection(imports + source, fn) };
  });
  const whenUse = new Map(JSON.parse(read("public/ai-catalog.json")).map((item) => [item.id, item.whenUse]));
  const items = LIBRARY_ITEMS.map((item) => {
    const [label, icon, tab] = SCREENS[item.id] ?? [];
    return { id: item.id, type: item.area === "blocks" ? "section" : "page", group: item.group, title: item.title, description: item.description, whenUse: item.whenUse ?? whenUse.get(item.id), ...(label && { screen: { label, icon, tab } }), ...toSection(read(item.src), item.id) };
  });
  const ids = new Set([...elements, ...items].map((item) => item.id));
  for (const starter of STARTERS) for (const id of starter.items) if (!ids.has(id)) throw new Error(`Starter ${starter.id}: no item ${id}`);
  // A template's own photos must exist, and be enough that none is shown twice.
  for (const { id, items: used, photos: own } of STARTERS.filter((starter) => starter.photos)) {
    const needed = photosIn(items.filter((item) => used.includes(item.id))).length;
    if (own.length < needed) throw new Error(`Starter ${id}: ${needed} photos needed, ${own.length} given`);
    for (const [file] of own) if (!fs.existsSync(path.join(process.cwd(), `public/gallery/photos/${file}.webp`))) throw new Error(`Starter ${id}: no photo ${file}`);
  }
  const photos = fs.readdirSync(path.join(process.cwd(), "public/gallery/photos")).filter((file) => file.endsWith(".webp")).sort();
  return { items: [...items, ...elements], starters: STARTERS, photos: photos.map((file) => `/gallery/photos/${file}`) };
}
