import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Disk loading is for Node, Bun, and Deno. Edge callers should pass imported
// data to createServer({ registry, theme, aiDesignRules, seoGuide, layouts, variants, landingDesign, landingPatterns, sections }).
/**
 * Sub-parts (partOf) and deprecated components (merged into another one, e.g. Switch into Checkbox) leave
 * search and listings; they stay under `deprecated` so old code still validates
 * and a lookup by name points at the replacement.
 */
export function activeRegistry(registry) {
  const all = registry?.components ?? [];
  return {
    ...registry,
    components: all.filter((c) => !c.deprecated && !c.partOf),
    // Sub-parts and hooks (Modal.Header, Tabs.Panel, useTheme): shown with their parent, not on their own.
    parts: [...(registry?.parts ?? []), ...all.filter((c) => c.partOf && !c.deprecated)],
    deprecated: [...(registry?.deprecated ?? []), ...all.filter((c) => c.deprecated)],
  };
}

export function loadDataFromDisk() {
  const directory = path.dirname(fileURLToPath(import.meta.url));
  const dataDirectory = path.resolve(directory, "..", "data");
  const readJson = (name) =>
    JSON.parse(fs.readFileSync(path.join(dataDirectory, name), "utf8"));

  const registry = readJson("components.json");
  const aiDesignRules = readJson("design-rules.json");
  const componentRules = registry.search?.componentRules ?? [];

  return {
    registry,
    theme: readJson("theme.json"),
    aiDesignRules: {
      ...aiDesignRules,
      blocks: {
        ...(aiDesignRules.blocks ?? {}),
        ...(componentRules.length ? { components: componentRules } : {}),
      },
    },
    seoGuide: readJson("seo-guide.json"),
    layouts: readJson("layouts.json"),
    variants: readJson("variants.json"),
    landingDesign: readJson("landing-design.json"),
    landingPatterns: readJson("landing-patterns.json"),
    sections: readJson("sections.json"),
  };
}
