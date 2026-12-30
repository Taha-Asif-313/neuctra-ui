// Turns an HTML-mode Studio project into one self-contained HTML page: React, the real
// @neuctra/ui components, lucide icons and Tailwind load from a CDN, the Neuctra theme
// CSS is inlined, and each section's JSX is compiled in the browser. The same page is
// the preview (in a sandboxed iframe) and the download.
//
// Each section compiles and renders on its own, so one broken section shows a notice
// instead of blanking the page, and tells the parent window which one failed.

import { SITE_URL } from "@/lib/seo/site";
import { LIVE } from "./live";
import { innerOf } from "./builder";
import { styleCss } from "./theme";

const VERSIONS = { react: "19.2.0", ui: "1.1.6", lucide: "0.548.0", motion: "13.2.0" };

const IMPORT_MAP = {
  imports: {
    react: `https://esm.sh/react@${VERSIONS.react}`,
    "react/": `https://esm.sh/react@${VERSIONS.react}/`,
    "react-dom": `https://esm.sh/react-dom@${VERSIONS.react}`,
    "react-dom/": `https://esm.sh/react-dom@${VERSIONS.react}/`,
    "@neuctra/ui": `https://esm.sh/@neuctra/ui@${VERSIONS.ui}?external=react,react-dom`,
    "lucide-react": `https://esm.sh/lucide-react@${VERSIONS.lucide}?external=react`,
    "framer-motion": `https://esm.sh/framer-motion@${VERSIONS.motion}?bundle&external=react,react-dom`,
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

let data = JSON.parse(document.getElementById("studio-data").textContent);
// Only whole pages move with Framer Motion, so other projects do not wait for it.
const Motion = data.sections.some((s) => s.uses.motion) ? await import("framer-motion") : {};
const h = React.createElement;
const report = (id, message) => window.parent !== window && window.parent.postMessage({ type: "studio-error", id, message: String(message).slice(0, 300) }, "*");
const Icon = (name) => Icons[name] || Icons[name + "Icon"] || Icons.Circle;
const Fallback = (name) => function Missing(props) { return h("span", { "data-missing": name }, props.children); };
const Notice = (text) => h("div", { className: "m-4 rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground" }, text);

class Boundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { report(this.props.id, error && error.message || error); }
  render() { return this.state.error ? Notice("\\u201c" + this.props.name + "\\u201d could not be shown.") : this.props.children; }
}

const HOOKS = "const { useState, useEffect, useRef, useMemo, useCallback, useId, Fragment, createContext, useContext, useSyncExternalStore, useLayoutEffect, useReducer } = React;";
// A name may be renamed, as in an import: "Menu as MenuIcon".
const bind = (use, from) => { const [name, local = name] = use.split(" as "); return "const " + local + " = " + from(JSON.stringify(name)) + ";"; };
function compile(section) {
  if (!section.code) return () => h("div", { "aria-hidden": true, className: "m-4 h-56 animate-pulse rounded-2xl bg-muted" });
  try {
    return build(section);
  } catch (error) {
    report(section.id, error && error.message || error);
    return () => Notice("\\u201c" + section.name + "\\u201d could not be shown.");
  }
}
function build(section) {
    const js = Babel.transform("function __section() {\\n" + section.code + "\\nreturn Section;\\n}", { presets: ["react"] }).code;
    const names = section.uses.ui.map((use) => bind(use, (n) => "N[" + n + "] || Fallback(" + n + ")"))
      .concat(section.uses.icons.map((use) => bind(use, (n) => "Icon(" + n + ")")), (section.uses.motion || []).map((use) => bind(use, (n) => "Motion[" + n + "]")))
      .join("\\n");
    const Section = new Function("React", "N", "Icon", "Fallback", "Motion", HOOKS + "\\n" + names + "\\n" + js + "\\nreturn __section();")(React, N, Icon, Fallback, Motion);
    if (typeof Section !== "function") throw new Error("No Section component");
    return Section;
}

// Compiled once per version of the code, so changing one section leaves the others (and what
// a visitor typed in them) alone.
const cache = new Map();
function componentOf(s) {
  const key = s.id + "\\n" + s.code;
  if (!cache.has(key)) cache.set(key, { Section: compile(s), version: cache.size });
  return cache.get(key);
}
let Frame = null, DropLine = null, Empty = null, rerender = () => {}, goTo = () => {}, ui = {};
/*LIVE*/
const part = (s, props, screen) => {
  const { Section, version } = componentOf(s);
  const body = h(Boundary, { key: version, id: s.id, name: s.name }, h(Section, props));
  // Menu links go to section ids, which ready-made code does not carry.
  const target = data.kind === "app" || s.code.includes('id="' + s.id + '"') ? null : h("span", { id: s.id, style: { display: "block", scrollMarginTop: "5rem" } });
  return Frame ? h(Frame, { key: s.id, part: s, screen }, target, body) : h(React.Fragment, { key: s.id }, target, body);
};
const withDrop = (nodes) => ui.drop == null ? nodes : [...nodes.slice(0, ui.drop), h(DropLine, { key: "drop" }), ...nodes.slice(ui.drop)];

function Site() {
  return h("div", { className: "min-h-dvh bg-background text-foreground" }, data.sections.length || !Empty ? withDrop(data.sections.map((s) => part(s))) : h(Empty));
}

function App() {
  // A template's app: its shell draws the tab bar and holds what the screens share.
  const shell = data.sections.find((s) => s.shell);
  const screens = data.sections.filter((s) => !s.screen && !s.shell);
  const tabs = screens.filter((s) => s.inNav);
  const [current, setCurrent] = React.useState((tabs[0] || screens[0] || {}).id);
  const go = (id) => data.sections.some((s) => s.id === id && !s.screen) && setCurrent(id);
  goTo = go;
  const screen = screens.find((s) => s.id === current) || screens[0];
  React.useEffect(() => { if (Frame && screen) window.parent.postMessage({ type: "studio-screen", id: screen.id }, "*"); }, [screen && screen.id]);
  if (!screen) return Empty ? h(Empty) : null;
  const parts = [screen, ...data.sections.filter((s) => s.screen === screen.id)];
  if (shell) {
    const { Section, version } = componentOf(shell);
    // Alone, the template's screen fills the phone and scrolls by itself; with parts under it, they scroll together.
    const fill = !screen.inner ? "" : parts.length > 1 ? "flex min-h-full shrink-0 flex-col" : "flex min-h-0 flex-1 flex-col";
    const shown = (show) => h("div", { "data-scroll": "", className: "flex min-h-0 flex-1 flex-col overflow-y-auto" },
      withDrop(parts.map((s, i) => (i ? part(s, { go }) : h("div", { key: s.id, className: fill }, part(s, { go, show }, true))))));
    return h("main", { "data-app": "", className: "h-dvh" }, h(Boundary, { key: version, id: shell.id, name: shell.name },
      h(Section, { app: { id: screen.id, go, items: tabs.map((t) => [t.id, t.name, Icon(t.icon)]), screen: shown } })));
  }
  if (data.web) {
    // A template's page sets the colours and font of the whole app, so it stays on the page while another one is open.
    const base = screens.find((s) => s !== screen && s.code.includes("html:root{"));
    const font = data.sections.map((s) => s.code.match(/page-font-[a-z0-9-]+/)).find(Boolean) || "";
    return h("div", { className: "flex h-dvh flex-col bg-background text-foreground md:flex-row " + font },
      tabs.length > 1 && h("nav", { "data-tabs": "", "aria-label": "Pages", className: "flex shrink-0 gap-1 overflow-auto border-border p-2 [scrollbar-width:none] max-md:border-b md:w-22 md:flex-col md:border-r" }, tabs.map((t) => h("button", {
        key: t.id, type: "button", "aria-current": t.id === screen.id ? "page" : undefined, onClick: () => go(t.id),
        className: "flex min-w-18 shrink-0 cursor-pointer flex-col items-center gap-1.5 rounded-xl px-1 py-2.5 text-xs font-medium text-secondary transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary aria-[current]:bg-primary aria-[current]:text-primary-foreground md:min-w-0",
      }, h(Icon(t.icon), { size: 20, "aria-hidden": true }), h("span", { className: "max-w-full truncate" }, t.name)))),
      h("main", { key: screen.id, "data-app": "", className: "min-h-0 min-w-0 flex-1 overflow-y-auto" }, withDrop(parts.map((s, i) => part(s, { go }, i === 0)))),
      base && h("div", { key: "look", hidden: true, inert: true }, h(Boundary, { key: componentOf(base).version, id: base.id, name: base.name }, h(componentOf(base).Section, { go }))));
  }
  return h("div", { className: "flex h-dvh flex-col bg-background text-foreground" },
    h("main", { key: screen.id, "data-app": "", className: "min-h-0 flex-1 overflow-y-auto" }, withDrop(parts.map((s, i) => part(s, { go }, i === 0)))),
    tabs.length > 1 && h("div", { "data-tabs": "" }, h(N.BottomNavigation, {
      items: tabs.map((t) => ({ id: t.id, label: t.name, icon: h(Icon(t.icon), { size: 20, "aria-hidden": true }) })),
      activeId: tabs.some((t) => t.id === current) ? current : "",
      onChange: go,
      position: "static",
      ariaLabel: "Screens",
    })));
}

function Root() {
  const [, tick] = React.useReducer((n) => n + 1, 0);
  React.useEffect(() => { rerender = tick; if (Frame) window.parent.postMessage({ type: "studio-ready" }, "*"); }, []);
  return h(data.kind === "app" ? App : Site);
}
createRoot(document.getElementById("root")).render(h(Root));
`;

/** What the page needs from a spec. */
export const pageData = (spec) => ({
  kind: spec.kind,
  web: spec.studio === "web",
  sections: spec.sections.map(({ id, name, inNav, icon, screen, shell, code, uses }) => ({ id, name, inNav, icon, screen, shell, inner: Boolean(innerOf({ code })), code, uses: uses ?? { ui: [], icons: [] } })),
});

/**
 * buildHtml(spec, themeCss) → the whole page as a string.
 * themeCss: the accent's CSS from templates.json (what `npx @neuctra/ui-cli init` writes).
 * live: adds the builder's editing tools, for the Studio preview only.
 */
export function buildHtml(spec, themeCss, { live = false } = {}) {
  const loader = LOADER.replace("/*LIVE*/", () => (live ? LIVE : ""));
  // The preview runs on this site; a download is opened anywhere, so its photos need full addresses.
  const data = live ? scriptJson(pageData(spec)) : scriptJson(pageData(spec)).replace(/(?<=["'`(])\/gallery\//g, `${SITE_URL}/gallery/`);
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
<style>main[data-app],[data-scroll]{container-type:size}main[data-app] .h-dvh{height:100cqh}main[data-app] .min-h-dvh{min-height:100cqh}</style>
<style id="studio-style">${styleCss(spec.style)}</style>
<script src="https://cdn.jsdelivr.net/npm/@babel/standalone@7/babel.min.js"></script>
</head>
<body>
<div id="root"></div>
<script type="application/json" id="studio-data">${data}</script>
<script type="module">${loader}</script>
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
