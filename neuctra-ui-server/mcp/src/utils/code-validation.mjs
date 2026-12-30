// Universal generated-code validation with Neuctra-first checks by default.
// It is deterministic and regex-based: useful as a fast guardrail, not a
// replacement for TypeScript or a real linter.

const UI_LIBRARY_PATTERNS = [
  { name: "MUI", pattern: /^@mui\// },
  { name: "Material UI", pattern: /^@material-ui\// },
  { name: "Ant Design", pattern: /^antd(?:\/|$)/ },
  { name: "Chakra UI", pattern: /^@chakra-ui\// },
  { name: "Radix UI", pattern: /^@radix-ui\// },
  { name: "Headless UI", pattern: /^@headlessui\// },
  { name: "shadcn", pattern: /(^|\/)shadcn(-ui)?(?:\/|$)/i },
  { name: "Bootstrap", pattern: /^(react-bootstrap|bootstrap|reactstrap)(?:\/|$)/ },
  { name: "HeroUI", pattern: /^@heroui\// },
  { name: "NextUI", pattern: /^@nextui-org\// },
  { name: "PrimeReact", pattern: /^primereact(?:\/|$)/ },
];

const RAW_CONTROL_TAGS = new Set(["button", "input", "select", "textarea", "table", "dialog"]);
const REACT_PROPS = new Set([
  "className", "children", "key", "ref", "id", "style", "title", "tabIndex", "role",
  "dangerouslySetInnerHTML", "suppressHydrationWarning", "defaultChecked", "defaultValue",
]);

// Native attributes accepted by components whose props extend HTML attributes.
const HTML_ATTRIBUTES = new Set([
  "hidden", "lang", "dir", "draggable", "translate", "slot", "inert", "autoFocus",
  "href", "target", "rel", "type", "name", "value", "disabled", "placeholder",
  "htmlFor", "form", "required", "readOnly", "multiple", "accept", "alt", "src",
  "width", "height", "loading", "download", "spellCheck", "autoComplete", "contentEditable",
]);

const severityWeight = { error: 20, warning: 8, info: 2 };
const unique = (values) => [...new Set(values.filter(Boolean))];

function severityFor(policy, severity) {
  if (policy === "universal") return severity === "error" ? "warning" : "info";
  if (policy === "neuctra-only" && severity === "warning") return "error";
  return severity;
}

function extractImportSources(code) {
  return [...code.matchAll(/(?:from\s+|import\s*)["']([^"']+)["']/g)].map((match) => match[1]);
}

// Names bound by every import, split into @neuctra/ui and everything else.
function extractImports(code) {
  const sources = [];
  const names = new Set();
  const otherNames = new Set();
  // The clause cannot contain a quote, so one match never spans two imports.
  const pattern = /import\s+([^"';]*?)\s+from\s+["']([^"']+)["']/g;
  for (const match of code.matchAll(pattern)) {
    const [, clause, source] = match;
    const isNeuctra = /^@neuctra\/ui(?:\/|$)/.test(source);
    if (isNeuctra) sources.push(source);
    const target = isNeuctra ? names : otherNames;
    const named = clause.match(/\{([^}]*)\}/);
    if (named) {
      for (const part of named[1].split(",")) {
        const name = part.trim().split(/\s+as\s+/).pop()?.trim();
        if (name) target.add(name);
      }
    }
    const defaultName = clause.match(/^\s*([A-Za-z_][\w]*)\s*(?:,|$)/);
    if (defaultName) target.add(defaultName[1]);
  }
  return { sources: unique(sources), names, otherNames };
}

// Skip a quoted string or template literal starting at `i`; returns the index
// just past its closing quote.
function skipString(code, i) {
  const quote = code[i];
  let j = i + 1;
  while (j < code.length) {
    if (code[j] === "\\") { j += 2; continue; }
    if (code[j] === quote) return j + 1;
    if (quote === "`" && code[j] === "$" && code[j + 1] === "{") { j = skipBraces(code, j + 1); continue; }
    j += 1;
  }
  return j;
}

// Skip a balanced {...} expression starting at the "{" at `i`. Strings and
// nested braces are respected, so `onChange={() => setOpen(a > b)}` and
// `sidebar={<Sidebar sections={[]} />}` are consumed as one value.
function skipBraces(code, i) {
  let depth = 0;
  let j = i;
  while (j < code.length) {
    const ch = code[j];
    if (ch === "\"" || ch === "'" || ch === "`") { j = skipString(code, j); continue; }
    if (ch === "{") depth += 1;
    else if (ch === "}") { depth -= 1; if (depth === 0) return j + 1; }
    j += 1;
  }
  return j;
}

// Read the top-level attribute names of the JSX opening tag whose name ends
// at `i`. Attributes of JSX nested inside attribute values are NOT included;
// those tags are found separately by extractTags.
function readTagAttributes(code, i) {
  const names = [];
  let j = i;
  while (j < code.length) {
    while (/\s/.test(code[j] ?? "")) j += 1;
    const ch = code[j];
    if (ch === undefined || ch === ">" || (ch === "/" && code[j + 1] === ">")) break;
    if (ch === "{") { j = skipBraces(code, j); continue; } // {...spread}
    const match = /^[A-Za-z_][A-Za-z0-9_:.-]*/.exec(code.slice(j, j + 200));
    if (!match) { j += 1; continue; }
    names.push(match[0]);
    j += match[0].length;
    while (/\s/.test(code[j] ?? "")) j += 1;
    if (code[j] !== "=") continue;
    j += 1;
    while (/\s/.test(code[j] ?? "")) j += 1;
    if (code[j] === "\"" || code[j] === "'") j = skipString(code, j);
    else if (code[j] === "{") j = skipBraces(code, j);
  }
  return names;
}

function extractTags(code) {
  const tags = [];
  // A JSX opening tag starts with "<Name" that is not part of a comparison or
  // a TypeScript generic call such as useState<string>(...).
  for (const match of code.matchAll(/<([A-Za-z][A-Za-z0-9.]*)/g)) {
    const before = code.slice(Math.max(0, match.index - 1), match.index);
    if (/[A-Za-z0-9_)\]]/.test(before)) continue; // a < b, foo<T>, arr[i]<x
    tags.push({ name: match[1], attributes: readTagAttributes(code, match.index + match[0].length) });
  }
  return tags;
}

function extractAttributes(names) {
  return names.filter((name) => !REACT_PROPS.has(name)
    && !name.startsWith("data-")
    && !name.startsWith("aria-")
    && !/^on[A-Z]/.test(name));
}

// Top-level arguments of the call whose "(" is at `open`.
function callArgs(code, open) {
  const args = [];
  let depth = 0;
  let start = open + 1;
  let j = open;
  while (j < code.length) {
    const ch = code[j];
    if (ch === "\"" || ch === "'" || ch === "`") { j = skipString(code, j); continue; }
    if ("([{".includes(ch)) depth += 1;
    else if (")]}".includes(ch)) {
      depth -= 1;
      if (depth === 0) { args.push(code.slice(start, j)); return args; }
    } else if (ch === "," && depth === 1) { args.push(code.slice(start, j)); start = j + 1; }
    j += 1;
  }
  return args;
}

// The code a timer runs: the inline callback, or the body of the function it names.
function callbackBody(code, arg = "") {
  const name = arg.trim();
  if (!/^[A-Za-z_$][\w$]*$/.test(name)) return arg;
  const def = new RegExp(`(?:function\\s+${name}\\s*\\([^)]*\\)\\s*|\\b${name}\\s*=\\s*(?:async\\s*)?(?:\\([^)]*\\)|[\\w$]+)\\s*=>\\s*)`).exec(code);
  if (!def) return "";
  const start = def.index + def[0].length;
  return code[start] === "{" ? code.slice(start, skipBraces(code, start)) : code.slice(start, code.indexOf("\n", start));
}

// React state setters (setOpen(...)), not timers or DOM methods (el.setAttribute).
const SET_STATE = /(?<![.\w$])set(?!Timeout\b|Interval\b|Immediate\b)[A-Z]\w*\s*\(/;
const HEAVY_EFFECT = /getContext\(\s*["'`]webgl|<Canvas\b|\bfrom\s+["'](?:three|ogl|@react-three\/fiber)["']/;
const EFFECT_GATE = /\b(?:useInView|IntersectionObserver|useEngaged|useLiteEffects|paused|whileInView)\b/;
const THIRD_PARTY = /googletagmanager|gtag\/js|google-analytics|clarity\.ms|hotjar|connect\.facebook\.net|intercom|crisp\.chat|tawk\.to/;

/** PageSpeed checks: the mistakes that cost the Neuctra UI home page its mobile score. */
function pageSpeedViolations(text, tags) {
  const found = [];
  const add = (severity, message, extra = {}) => found.push({ severity, category: "pagespeed", message, ...extra });

  for (const match of text.matchAll(/\b(setTimeout|setInterval|requestAnimationFrame)\s*\(/g)) {
    const args = callArgs(text, match.index + match[0].length - 1);
    const delay = match[1] === "requestAnimationFrame" ? 0 : Number(args[1]?.trim() || 0);
    if (delay <= 50 && SET_STATE.test(callbackBody(text, args[0]))) {
      add("error", `React state is set from ${match[1]}${match[1] === "requestAnimationFrame" ? "" : ` every ${delay}ms`}: every frame re-renders React and blocks the main thread. Animate with motion values (useMotionValue, animate), CSS, or direct style writes.`);
      break;
    }
  }

  if (HEAVY_EFFECT.test(text) && !EFFECT_GATE.test(text)) {
    add("error", "WebGL or canvas effect with no visibility or interaction gate. Pause it off-screen (useInView), start it on first interaction (useEngaged), and use the still version with useLiteEffects.");
  }
  if (/repeat\s*:\s*Infinity/.test(text) && !EFFECT_GATE.test(text) && !/useReducedMotion|MotionConfig/.test(text)) {
    add("warning", "Infinite Framer Motion loop with no in-view or reduced-motion gate. Run it only while visible.");
  }

  const raster = unique([...text.matchAll(/["'`](\/[^"'`\s]+\.(?:png|jpe?g))["'`]/gi)].map((m) => m[1]))
    .filter((src) => !/(?:^|[/_-])(?:og|opengraph|twitter|favicon|apple-touch|logo)/i.test(src));
  if (raster.length) {
    add("warning", "PNG/JPG images in the page. Serve WebP or AVIF resized to their display size.", { images: raster });
  }
  const unsized = tags.filter((tag) => tag.name === "img" && !(tag.attributes.includes("width") && tag.attributes.includes("height"))).length;
  if (unsized) {
    add("warning", `${unsized} <img> without width and height: the layout shifts as it loads (CLS). Give both, or wrap it in an aspect-ratio box.`);
  }

  if (THIRD_PARTY.test(text) && /strategy\s*=\s*["'{]*(?:afterInteractive|beforeInteractive)/.test(text)) {
    add("warning", "Third-party script (analytics, chat, pixel) loads during page load. Use next/script strategy=\"lazyOnload\".");
  }
  if (/from\s+["']next\/font/.test(text)) {
    const weights = [...text.matchAll(/\bweight\s*:\s*\[([^\]]*)\]/g)].map((m) => m[1].split(",").filter((w) => w.trim()).length);
    if (weights.some((count) => count > 5)) add("warning", "Font loads more than five weights. Load only the weights the site uses.");
  }
  return found;
}

const SOFT_EFFECT = /(?<=[\s"'`:])(?:(?:backdrop-)?blur(?:-(?:xs|sm|md|lg|xl|2xl|3xl)|-\[[^\]]+\])|backdrop-blur(?![-\w])|bg-(?:gradient-to|linear|radial|conic)-?[^\s"'`]*|bg-clip-text|(?:shadow|drop-shadow)-\[0_0[^\]]*\]|shadow-primary[^\s"'`]*)(?=[\s"'`])/g;

/** The look the user asked for: no gradient, glow or blur (rule 43) and the website rules 78 to 84. */
function lookViolations(text) {
  const found = [];
  const add = (rule, message, extra = {}) => found.push({ severity: "warning", category: "look", rule, message, ...extra });

  const soft = unique([...text.matchAll(SOFT_EFFECT)].map(([name]) => name));
  if (/\bfilter["']?\s*:\s*["'`]?blur\((?!0)/.test(text)) soft.push("filter: blur()");
  // Hairline grids (1px stops) and masks are drawn with gradients but do not look like one.
  if (text.split("\n").some((line) => /(?:linear|radial|conic)-gradient\(/.test(line) && !/\b1px\b|mask/i.test(line))) soft.push("CSS gradient");
  if (soft.length) add(43, "Gradient, glow or blur. Use solid theme colours, lines, photos and motion; for text on a photo, a flat overlay such as bg-black/50.", { found: soft });

  // Plain "shadow" is also an ordinary word, so it only counts inside a className.
  const shadows = unique([...text.matchAll(/(?<=[\s"'`:])(?:drop-)?shadow-(?:2xs|xs|sm|md|lg|xl|2xl)(?=[\s"'`])/g)].map(([name]) => name));
  if (/className=\{?["'`](?:[^"'`]*\s)?shadow[\s"'`]/.test(text)) shadows.push("shadow");
  if (shadows.length) add(40, "Shadow on a surface you style yourself. Use a border, a background change or space.", { found: shadows });

  const lines = [...text.matchAll(/<(?:section|footer|motion\.section)\b[^>]*?className=(?:"([^"]*)"|\{`([^`]*)`)/g)]
    .filter(([, a, b]) => /(?:^|\s)border-[tby](?=\s|$)/.test(a ?? b)).length;
  if (lines > 1) add(81, `${lines} sections have a line at the top or bottom. Keep one at most; separate sections with space or a change of background.`);

  const classes = (text.match(/(?<=["'`])[^"'`<>=;{}]*\bbg-primary\b[^"'`<>=;{}]*(?=["'`])/g) ?? []).map((list) => ` ${list.replace(/\s+/g, " ")} `);
  if (classes.some((list) => list.includes(" bg-primary ") && / text-(?:foreground|secondary|muted-foreground|background|black|card-foreground) /.test(list))) {
    add(78, "Text on bg-primary is not white. Use text-primary-foreground.");
  }
  const onPrimary = text.match(/--primary-foreground\s*:\s*([^;]+);/g)?.filter((line) => !/#fff(?:fff)?\b|white|var\(|\$\{|oklch\(1(?:\.0+)? 0|0 0% 100%/i.test(line));
  if (onPrimary?.length) add(78, "--primary-foreground is not white. Set it to #ffffff and darken --primary if white is hard to read on it.");

  const radii = unique([...text.matchAll(/(?<=[\s"'`:])rounded-(?:none|sm|md|lg|xl|2xl|3xl|\[(?!inherit)[^\]]+\])(?=[\s"'`])/g)].map(([name]) => name));
  if (radii.some((name) => name.includes("[")) || (radii.includes("rounded-none") && radii.length > 1)) {
    add(82, "Mixed corner styles. Set the chosen style once with the --radius-* variables and use rounded-md to rounded-2xl. A drawn phone or device may keep its own shape.", { found: radii });
  }
  return found;
}

export function validateUiCode(code, {
  sourcePolicy = "neuctra-first",
  registry,
  fileName,
} = {}) {
  const text = String(code ?? "");
  const policy = ["neuctra-first", "neuctra-only", "universal"].includes(sourcePolicy)
    ? sourcePolicy
    : "neuctra-first";
  const components = registry?.components ?? [];
  const known = [...components, ...(registry?.parts ?? []), ...(registry?.deprecated ?? [])];
  // Dot-components (<Modal.Header>) are looked up by how they are written.
  const byName = new Map([...known.map((c) => [c.name, c]), ...known.filter((c) => c.use?.includes(".")).map((c) => [c.use, c])]);
  const violations = [];
  const add = (severity, message, extra = {}) => {
    violations.push({ severity: severityFor(policy, severity), message, ...extra });
  };

  const importSources = extractImportSources(text);
  const neuctraImports = extractImports(text);
  const tags = extractTags(text);
  const usedNames = unique(tags.map((tag) => tag.name));
  const usedNeuctraComponents = usedNames.filter((name) => neuctraImports.names.has(name));

  for (const library of UI_LIBRARY_PATTERNS) {
    const matches = importSources.filter((source) => library.pattern.test(source));
    if (matches.length) {
      add("warning", `Foreign UI library import detected: ${library.name}. Use Neuctra UI first.`, {
        imports: matches,
      });
    }
  }

  for (const tag of tags) {
    if (!RAW_CONTROL_TAGS.has(tag.name)) continue;
    add("warning", `Raw <${tag.name}> used. Prefer the matching Neuctra UI component.`, {
      component: tag.name,
    });
  }

  for (const name of usedNames) {
    const component = byName.get(name);
    // A same-named component from another package (next/image's Image) is not a Neuctra one.
    const root = name.split(".")[0];
    if (!component || neuctraImports.otherNames.has(root)) continue;
    if (!neuctraImports.names.has(root)) {
      add("warning", `${name} looks like a Neuctra component but was not imported from @neuctra/ui.`, {
        component: name,
      });
      continue;
    }
    if (component.deprecated) {
      add("warning", `${name} is deprecated. ${component.deprecated}`, { component: name });
    }
    const validProps = new Set((component.props ?? []).map((prop) => prop.name));
    // Components that extend native HTML attributes accept those too.
    const extendsHtml = /HTMLAttributes|HTMLProps|ComponentProps/.test(JSON.stringify(component.extends ?? ""));
    const attrs = unique(tags.filter((tag) => tag.name === name).flatMap((tag) => extractAttributes(tag.attributes)));
    const unknown = attrs.filter((attr) => !validProps.has(attr) && !(extendsHtml && /^[a-z][a-zA-Z]*$/.test(attr) && HTML_ATTRIBUTES.has(attr)));
    if (unknown.length) {
      add("error", `${name} received unknown prop(s): ${unknown.join(", ")}`, {
        component: name,
        props: unknown,
      });
    }
  }

  const used = new Set(usedNames);
  if (used.has("Modal") && !used.has("ModalBody") && !used.has("Modal.Body") && !/<Modal\b[^>]*placement=["']sheet/.test(text)) {
    add("warning", "Modal should include ModalHeader, ModalBody, and ModalFooter for accessible structure.");
  }
  if (used.has("Table") && !used.has("TBody") && !used.has("Table.Body") && !/<Table\b[^>]*\bcolumns=/.test(text)) {
    add("warning", "Table should include THead and TBody for semantic table structure.");
  }
  if (used.has("Tabs") && !used.has("TabList") && !used.has("Tabs.List")) {
    add("warning", "Tabs should include TabList and TabPanels.");
  }

  if (/#[0-9a-fA-F]{3,8}\b/.test(text)) {
    add("warning", "Hardcoded hex color detected. Prefer semantic theme tokens.");
  }
  if (/\b(?:bg|text|border)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/.test(text)) {
    add("warning", "Hardcoded Tailwind palette color detected. Prefer semantic theme tokens.");
  }

  const needsStates = used.has("Table") || used.has("Modal") || used.has("Card");
  if (needsStates && !/\b(isLoading|loading|empty|error|success|no results)\b/i.test(text)) {
    add("info", "No loading/empty/error state markers found. Add states required by the selected layout.");
  }

  // PageSpeed is not a source-policy matter: these keep their severity under every policy.
  violations.push(...pageSpeedViolations(text, tags));

  violations.push(...lookViolations(text));

  const score = Math.max(0, 100 - violations.reduce((total, violation) => total + (severityWeight[violation.severity] ?? 1), 0));
  const passed = !violations.some((violation) => violation.severity === "error");

  return {
    tool: "validate-ui-code",
    sourcePolicy: policy,
    ...(fileName ? { fileName } : {}),
    score,
    passed,
    neuctraImports: neuctraImports.sources,
    foreignUiImports: importSources.filter((source) => UI_LIBRARY_PATTERNS.some((library) => library.pattern.test(source))),
    usedNeuctraComponents,
    violations,
    summary: passed
      ? "No blocking Neuctra UI contract errors found."
      : "Fix the errors before presenting the generated UI.",
    nextAction: passed
      ? violations.some((violation) => violation.severity === "warning")
        ? "Fix the warnings too, unless one is clearly wrong for this page, then call validate-ui-code again."
        : "Rerun after any edits, then do a visual review."
      : "Fix every error, then call validate-ui-code again.",
  };
}
