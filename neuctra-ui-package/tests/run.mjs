/*
 * Browser tests: `npm test`, or `npm test -- F1 O3` for some of them.
 * Each <area>.test.mjs exports `tests`; its pages are in <area>.cases.tsx. A
 * test's first word is the id of the page it opens (`/#F1`).
 * AREA=forms loads only that area.
 * BROWSER=firefox or webkit instead of the installed Chrome (first run
 * `npx playwright-core install firefox webkit`).
 * LIB=/path/to/src runs the same tests against another copy of the source.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as playwright from "playwright-core";
import tailwind from "@tailwindcss/vite";
import { build } from "vite";
import { buildThemeBlock } from "../../neuctra-ui-cli/lib/update-css.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const lib = path.resolve(process.env.LIB ?? path.join(here, "../src"));

/* ---------------------------------- build --------------------------------- */
const root = fs.mkdtempSync(path.join(os.tmpdir(), "neuctra-ui-test-"));
const modules = path.join(here, "../node_modules");
fs.mkdirSync(path.join(root, "public"));
fs.writeFileSync(path.join(root, "public/good.svg"), '<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50"><rect width="50" height="50"/></svg>');
fs.writeFileSync(path.join(root, "app.css"), `@import "${modules}/tailwindcss/index.css";\n@source "${lib}";\n${buildThemeBlock("#f25c0a")}`);
fs.writeFileSync(path.join(root, "index.html"), `<!doctype html><html lang="en"><link rel="stylesheet" href="./app.css"><body><div id="root"></div><script type="module" src="./main.tsx"></script></body></html>`);
const areas = fs.readdirSync(here).flatMap((file) => file.match(/^(.+)\.test\.mjs$/)?.[1] ?? []).filter((area) => !process.env.AREA || area === process.env.AREA);
fs.writeFileSync(path.join(root, "main.tsx"), `
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
${areas.map((area, i) => `import { cases as cases${i} } from ${JSON.stringify(path.join(here, `${area}.cases.tsx`))};`).join("\n")}
const cases = { ${areas.map((_, i) => `...cases${i}`).join(", ")} };
const Case = cases[location.hash.slice(1)];
createRoot(document.getElementById("root")).render(<StrictMode><div style={{ padding: 24 }}><Case /></div></StrictMode>);
`);
await build({
  root,
  configFile: false,
  logLevel: "error",
  plugins: [tailwind()],
  esbuild: { jsx: "automatic" },
  resolve: {
    alias: [
      { find: "@lib", replacement: path.join(lib, "index.ts") },
      ...["react-dom", "react", "framer-motion", "lucide-react", "clsx", "tailwind-merge"].map((name) => ({ find: new RegExp(`^${name}(?=/|$)`), replacement: path.join(modules, name) })),
    ],
  },
  build: { minify: false, chunkSizeWarningLimit: 5000 },
});

const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };
const server = http.createServer((req, res) => {
  const file = path.join(root, "dist", req.url === "/" ? "index.html" : new URL(req.url, "http://x").pathname);
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream" }).end(fs.readFileSync(file));
});
await new Promise((ready) => server.listen(0, "127.0.0.1", ready));
const url = `http://127.0.0.1:${server.address().port}/`;

/* ----------------------------------- run ---------------------------------- */
const only = process.argv.slice(2);
const tests = Object.assign({}, ...(await Promise.all(areas.map((area) => import(`./${area}.test.mjs`)))).map((m) => m.tests));
// D5 swipes with real touch events, which only Chrome can be sent.
const queue = Object.entries(tests).filter(([name]) => !process.env.BROWSER || !name.startsWith("D5 ")).filter(([name]) => !only.length || only.some((id) => name.split(" ")[0].match(/^[A-Z]*\d+/)?.[0] === id || name.split(" ")[0] === id));
const total = queue.length;
let failed = 0;
const browser = await (process.env.BROWSER ? playwright[process.env.BROWSER].launch() : playwright.chromium.launch({ channel: "chrome" }));
const worker = async () => {
  for (let next; (next = queue.shift()); ) {
    const [name, test] = next;
    const context = await browser.newContext({ viewport: { width: 1100, height: 800 }, hasTouch: name.startsWith("D5") });
    const page = await context.newPage();
    page.setDefaultTimeout(4000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    try {
      await page.goto(`${url}#${name.split(" ")[0]}`);
      await page.locator("#root > div").waitFor();
      await test(page);
      assert.deepEqual(errors, []);
      console.log(`ok    ${name}`);
    } catch (error) {
      failed++;
      console.log(`FAIL  ${name}\n      ${[error.message, ...errors].join("\n").trim().split("\n").slice(0, 8).join("\n      ")}`);
    }
    await context.close();
  }
};
await Promise.all(Array.from({ length: 4 }, worker));
await browser.close();
server.close();
fs.rmSync(root, { recursive: true });
console.log(`${total - failed} of ${total} passed`);
process.exitCode = failed ? 1 : 0;
