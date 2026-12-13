// Fixes known problems in Aceternity UI registry files after `shadcn add`:
// imports of files the registry never ships, missing keyframes, and demo colours
// that ignore the Neuctra theme. Every patch matches the upstream text exactly,
// so running it twice, or on a file the user already edited, changes nothing.
// shortcut: pinned to the Dec 2026 registry text; re-check when Aceternity updates these items.
import fs from "node:fs/promises";
import path from "node:path";

const EXTENSIONS = [".tsx", ".jsx", ".ts", ".js"];

const AURORA_CSS = `
/* Aceternity Aurora, recoloured from the theme (added by neuctra-ui-setup). The
   stripes use the page background, so the layer works in light and dark. It
   moves by transform only, so it stays cheap on low-end machines. */
.aurora-layer {
  --aurora-stripes: repeating-linear-gradient(100deg, var(--background) 0%, var(--background) 7%, transparent 10%, transparent 12%, var(--background) 16%);
  --aurora-colors: repeating-linear-gradient(100deg, var(--primary) 10%, color-mix(in oklab, var(--primary) 55%, #22d3ee) 15%, color-mix(in oklab, var(--primary) 50%, #a3e635) 20%, color-mix(in oklab, var(--primary) 60%, #14b8a6) 25%, var(--primary) 30%);
  position: absolute;
  inset: -40px 0 0;
  overflow: hidden;
  opacity: 0.3;
}
.dark .aurora-layer { opacity: 0.45; }
.aurora-layer::after {
  content: "";
  position: absolute;
  inset: 0 auto 0 0;
  width: 300%;
  background-image: var(--aurora-stripes), var(--aurora-colors);
  background-size: 66.666% 100%, 33.333% 100%;
  filter: blur(18px);
  animation: aurora 60s linear infinite;
  will-change: transform;
}
@keyframes aurora {
  from { transform: translateX(0); }
  to { transform: translateX(-66.666%); }
}
[data-motion="paused"] .aurora-layer::after { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) { .aurora-layer::after { animation: none; } }
`;

const METEOR_CSS = `
/* Aceternity Meteors ship no keyframes (added by neuctra-ui-setup). */
@theme inline {
  --animate-meteor-effect: meteor 5s linear infinite;
  @keyframes meteor {
    0% { transform: rotate(215deg) translateX(0); opacity: 1; }
    70% { opacity: 1; }
    100% { transform: rotate(215deg) translateX(-500px); opacity: 0; }
  }
}
[data-motion="paused"] .animate-meteor-effect { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) { .animate-meteor-effect { animation: none; opacity: 0; } }
`;

const auroraComponent = (alias, ts) => `"use client";
import { cn } from "${alias}/lib/utils";

// Aceternity Aurora as a decorative layer, recoloured from the Neuctra theme
// (.aurora-layer in effects.css). Place it inside a \`relative\` parent.
export const AuroraBackground = ({ className, showRadialGradient = true }${ts ? ": { className?: string; showRadialGradient?: boolean }" : ""}) => (
  <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
    <div
      className={cn(
        "aurora-layer",
        showRadialGradient && "[mask-image:radial-gradient(ellipse_at_50%_0%,black_10%,transparent_70%)]",
      )}
    />
  </div>
);
`;

// [find, replace, what it fixes]. find is a string or a RegExp.
const PATCHES = {
  compare: [
    [/^import \{ SparklesCore \} from ["']@[^"']*\/components\/ui\/sparkles["'];?\r?\n/m, "", "removed the import of sparkles, which the registry item does not ship"],
    [/[ \t]*<div className="w-10 h-3\/4[^"]*">\s*<MemoizedSparklesCore[\s\S]*?\/>\s*<\/div>\r?\n/, "", ""],
    [/^const MemoizedSparklesCore = React\.memo\(SparklesCore\);?\r?\n?/m, "", ""],
    [/import \{ IconDotsVertical \} from ["']@tabler\/icons-react["'];?/, 'import { GripVertical } from "lucide-react";', "lucide icon instead of tabler"],
    ['<IconDotsVertical className="h-4 w-4 text-black" />', '<GripVertical aria-hidden="true" className="h-4 w-4 text-background" />', ""],
    ["via-indigo-500", "via-primary", "theme colours"],
    ["from-indigo-400", "from-primary/60", ""],
    ["from-cyan-400", "from-primary", ""],
    ["bg-white z-30", "bg-foreground z-30", ""],
    ["shadow-[0px_-1px_0px_0px_#FFFFFF40]", "", ""],
  ],
  "glowing-effect": [
    ["rounded-[inherit] border opacity-0", "rounded-[inherit] border border-border opacity-0", "border-border (Tailwind v4 borders default to currentColor)"],
    [/#(?:dd7bbb|d79f1e|5a922c|4c7894)00/g, "transparent", "theme colours"],
    [/#dd7bbb|#5a922c/g, "var(--primary)", ""],
    [/#d79f1e/g, "color-mix(in oklab, var(--primary) 60%, var(--foreground))", ""],
    [/#4c7894/g, "color-mix(in oklab, var(--primary) 50%, transparent)", ""],
  ],
  "hover-border-gradient": [
    [/hsl\(0, 0%, 100%\)/g, "var(--primary)", "theme colours"],
    [/rgba\(255, 255, 255, 0\)/g, "transparent", ""],
    ["#3275F8", "var(--primary)", ""],
    ["border  content-center bg-black/20 hover:bg-black/10 transition duration-500 dark:bg-white/20", "border border-border content-center bg-foreground/10 hover:bg-foreground/5 transition duration-500", ""],
    ["text-white z-10 bg-black", "text-foreground z-10 bg-background", ""],
    ['<div className="bg-black absolute z-1', '<div className="bg-background absolute z-1', ""],
  ],
  "container-scroll-animation": [
    [/\s*boxShadow:\s*"0 0 #0000004d[^"]*",/, "", "theme colours, no hard shadow"],
    ["border-[#6C6C6C]", "border-border", ""],
    ["bg-[#222222] rounded-[30px] shadow-2xl", "bg-card rounded-[30px]", ""],
    ["bg-gray-100 dark:bg-zinc-900", "bg-background", ""],
    ["h-[30rem] md:h-[40rem] w-full", "w-full", "card height follows its content"],
    ["h-[60rem] md:h-[80rem]", "h-[46rem] md:h-[60rem]", "shorter scroll runway"],
    ["py-10 md:py-40", "py-10 md:py-24", ""],
  ],
  meteors: [
    ["bg-slate-500", "bg-primary", "theme colours"],
    ["before:from-[#64748b]", "before:from-primary", ""],
    ["shadow-[0_0_0_1px_#ffffff10]", "", ""],
  ],
};

function applyPatches(text, patches) {
  const fixed = [];
  let result = text;
  let label = "";
  for (const [find, replace, what] of patches) {
    if (what) label = what;
    const next = typeof find === "string" ? result.split(find).join(replace) : result.replace(find, replace);
    if (next !== result && label && !fixed.includes(label)) fixed.push(label);
    result = next;
  }
  return { result, fixed };
}

async function findComponent(uiDir, name) {
  for (const ext of EXTENSIONS) {
    const file = path.join(uiDir, `${name}${ext}`);
    const text = await fs.readFile(file, "utf8").catch(() => null);
    if (text !== null) return { file, text, ts: ext.startsWith(".ts") };
  }
  return null;
}

async function appendCssOnce(cssFile, marker, css) {
  const current = await fs.readFile(cssFile, "utf8").catch(() => "");
  if (current.includes(marker)) return false;
  await fs.writeFile(cssFile, `${current.trimEnd()}\n${css}`);
  return true;
}

/**
 * Patches Aceternity files already installed in `${baseDir}/components/ui`.
 * Returns one line per change, for the setup report.
 */
export async function patchInstalledEffects({ baseDir, alias, effectsCss, rel }) {
  const uiDir = path.join(baseDir, "components", "ui");
  const changes = [];

  for (const [name, patches] of Object.entries(PATCHES)) {
    const found = await findComponent(uiDir, name);
    if (!found) continue;
    const { result, fixed } = applyPatches(found.text, patches);
    if (result !== found.text) {
      await fs.writeFile(found.file, result);
      changes.push(`Patched ${rel(found.file)}: ${fixed.join(", ")}`);
    }
  }

  const meteors = await findComponent(uiDir, "meteors");
  if (meteors && (await appendCssOnce(effectsCss, "--animate-meteor-effect", METEOR_CSS))) {
    changes.push(`Added the meteor keyframes to ${rel(effectsCss)}`);
  }

  // The upstream aurora is a full-screen <main> wrapper in blue; replace it with the themed layer.
  const aurora = await findComponent(uiDir, "aurora-background");
  if (aurora && aurora.text.includes("<main>")) {
    await fs.writeFile(aurora.file, auroraComponent(alias, aurora.ts));
    changes.push(`Replaced ${rel(aurora.file)} with a theme-coloured aurora layer (no nested <main>)`);
  }
  if (aurora && (await appendCssOnce(effectsCss, ".aurora-layer {", AURORA_CSS))) {
    changes.push(`Added the aurora styles to ${rel(effectsCss)}`);
  }

  return changes;
}
