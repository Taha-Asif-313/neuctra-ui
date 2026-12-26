import fs from "node:fs";
import path from "node:path";
import { SITE_URL } from "@/lib/seo/site";

// Build time only: reads an item's source and every project file it imports.
const EXTENSIONS = ["", ".js", ".jsx"];

function resolve(from, target) {
  const base = target.startsWith("@/") ? target.slice(2) : path.posix.join(path.posix.dirname(from), target);
  return EXTENSIONS.map((extension) => base + extension).find((file) => fs.statSync(path.join(process.cwd(), file), { throwIfNoEntry: false })?.isFile());
}

/** [{ name, code }], the item first and then its local imports. */
export function readSource(entry) {
  const files = new Map();
  const visit = (file) => {
    if (files.has(file)) return;
    const code = fs.readFileSync(path.join(process.cwd(), file), "utf8");
    files.set(file, code);
    for (const [, target] of code.matchAll(/from\s+["']((?:@\/|\.\.?\/)[^"']+)["']/g)) {
      const next = resolve(file, target);
      if (!next) throw new Error(`${file} imports ${target}, which does not exist`);
      visit(next);
    }
  };
  visit(entry);
  // Full photo URLs, so the copied code shows its pictures in any project.
  return [...files].map(([name, code]) => ({ name, code: code.replaceAll("/gallery/photos/", `${SITE_URL}/gallery/photos/`) }));
}

/** Names imported from @neuctra/ui by the item itself. */
export function componentsUsed(files) {
  const names = [...files[0].code.matchAll(/import\s*{([^}]+)}\s*from\s*["']@neuctra\/ui["']/g)].flatMap((match) => match[1].split(","));
  return names.map((name) => name.trim()).filter(Boolean).sort();
}
