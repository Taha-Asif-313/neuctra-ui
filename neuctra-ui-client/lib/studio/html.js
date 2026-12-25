// Turns an HTML-mode Studio project into one self-contained HTML page: React, the real
// @neuctra/ui components, lucide icons and Tailwind load from a CDN, the Neuctra theme
// CSS is inlined, and each section's JSX is compiled in the browser. The same page is
// the preview (in a sandboxed iframe) and the download.
//
// Each section compiles and renders on its own, so one broken section shows a notice
// instead of blanking the page, and tells the parent window which one failed.

const VERSIONS = { react: "19.2.0", ui: "1.1.6", lucide: "0.548.0" };

const IMPORT_MAP = {
  imports: {
    react: `https://esm.sh/react@${VERSIONS.react}`,
    "react/": `https://esm.sh/react@${VERSIONS.react}/`,
    "react-dom": `https://esm.sh/react-dom@${VERSIONS.react}`,
    "react-dom/": `https://esm.sh/react-dom@${VERSIONS.react}/`,
    "@neuctra/ui": `https://esm.sh/@neuctra/ui@${VERSIONS.ui}?external=react,react-dom`,
    "lucide-react": `https://esm.sh/lucide-react@${VERSIONS.lucide}?external=react`,
  },
};

const escapeHtml = (text) => String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
// JSON inside <script>: "<" escaped so no string can close the tag.
const scriptJson = (value) => JSON.stringify(value).replace(/</g, "\\u003c");

/** The CLI's theme CSS, made for the Tailwind browser build (it brings Tailwind itself). */
const browserTheme = (css) => css.replace(/^@import\s+"tailwindcss";\s*$/m, "").replace(/^@source\s+.*$/gm, "");

// Runs inside the page. Plain JS (no JSX), so only the sections need Babel.
const LOADER = `
import React from "react";
import { createRoot } from "react-dom/client";
import * as N from "@neuctra/ui";
import * as Icons from "lucide-react";

const data = JSON.parse(document.getElementById("studio-data").textContent);
const h = React.createElement;
const report = (id, message) => window.parent !== window && window.parent.postMessage({ type: "studio-error", id, message: String(message).slice(0, 300) }, "*");
const Icon = (name) => Icons[name] || Icons[name + "Icon"] || Icons.Circle;
const Fallback = (name) => function Missing(props) { return h("span", { "data-missing": name }, props.children); };
const Notice = (text) => h("div", { className: "m-4 rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground" }, text);

class Boundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { report(this.props.id, error && error.message || error); }
  render() { return this.state.error ? Notice("\\u201c" + this.props.name + "\\u201d could not be shown. Ask Studio to fix it.") : this.props.children; }
}

const HOOKS = "const { useState, useEffect, useRef, useMemo, useCallback, useId, Fragment } = React;";
function compile(section) {
  if (!section.code) return () => h("div", { "aria-hidden": true, className: "m-4 h-56 animate-pulse rounded-2xl bg-muted" });
  try {
    const js = Babel.transform("function __section() {\\n" + section.code + "\\nreturn Section;\\n}", { presets: ["react"] }).code;
    const names = section.uses.ui.map((n) => "const " + n + " = N." + n + " || Fallback(" + JSON.stringify(n) + ");")
      .concat(section.uses.icons.map((n) => "const " + n + " = Icon(" + JSON.stringify(n) + ");"))
      .join("\\n");
    const Section = new Function("React", "N", "Icon", "Fallback", HOOKS + "\\n" + names + "\\n" + js + "\\nreturn __section();")(React, N, Icon, Fallback);
    if (typeof Section !== "function") throw new Error("No Section component");
    return Section;
  } catch (error) {
    report(section.id, error && error.message || error);
    return () => Notice("\\u201c" + section.name + "\\u201d has a code error. Ask Studio to fix it.");
  }
}

const compiled = Object.fromEntries(data.sections.map((s) => [s.id, compile(s)]));
const part = (s, props) => h(Boundary, { key: s.id, id: s.id, name: s.name }, h(compiled[s.id], props));

function Site() {
  return h("div", { className: "min-h-dvh bg-background text-foreground" }, data.sections.map((s) => part(s)));
}

function App() {
  const tabs = data.sections.filter((s) => s.inNav);
  const [current, setCurrent] = React.useState((tabs[0] || data.sections[0]).id);
  const go = (id) => data.sections.some((s) => s.id === id) && setCurrent(id);
  const screen = data.sections.find((s) => s.id === current) || data.sections[0];
  return h("div", { className: "flex h-dvh flex-col bg-background text-foreground" },
    h("main", { className: "min-h-0 flex-1 overflow-y-auto" }, part(screen, { go })),
    tabs.length > 1 && h(N.BottomNavigation, {
      items: tabs.map((t) => ({ id: t.id, label: t.name, icon: h(Icon(t.icon), { size: 20, "aria-hidden": true }) })),
      activeId: tabs.some((t) => t.id === current) ? current : "",
      onChange: go,
      position: "static",
      ariaLabel: "Screens",
    }));
}

createRoot(document.getElementById("root")).render(h(data.kind === "app" ? App : Site));
`;

/**
 * buildHtml(spec, themeCss) → the whole page as a string.
 * themeCss: the accent's CSS from templates.json (what `npx @neuctra/ui-cli init` writes).
 */
export function buildHtml(spec, themeCss) {
  const data = {
    kind: spec.kind,
    sections: spec.sections.map(({ id, name, inNav, icon, code, uses }) => ({ id, name, inNav, icon, code, uses: uses ?? { ui: [], icons: [] } })),
  };
  return `<!doctype html>
<html lang="en" class="${spec.style.theme === "dark" ? "dark" : "light"}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(spec.title)}</title>
${spec.summary ? `<meta name="description" content="${escapeHtml(spec.summary)}" />\n` : ""}<!-- Made with Neuctra Studio: React + @neuctra/ui ${VERSIONS.ui}, styled with Tailwind CSS. -->
<script type="importmap">${scriptJson(IMPORT_MAP)}</script>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@neuctra/ui@${VERSIONS.ui}/dist/style.css" />
<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
<style type="text/tailwindcss">${browserTheme(themeCss)}</style>
<script src="https://cdn.jsdelivr.net/npm/@babel/standalone@7/babel.min.js"></script>
</head>
<body>
<div id="root"></div>
<script type="application/json" id="studio-data">${scriptJson(data)}</script>
<script type="module">${LOADER}</script>
</body>
</html>
`;
}

let themes = null;
/** The theme CSS for every accent, loaded once (it ships with the Studio templates). */
export async function loadThemes() {
  themes ??= import("./templates.json").then((m) => m.default.css);
  return themes;
}
