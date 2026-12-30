// Takes the pictures of App Studio's phone screens (public/gallery/mobile-*.webp), drawn by the
// same page Studio shows. Needs the site running, and playwright: npm i --no-save playwright
//   GALLERY_URL=http://localhost:3000 node scripts/capture-screens.mjs [id ...]
import fs from "node:fs";
import path from "node:path";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
// The site's own files use "@/" and leave out ".js".
registerHooks({
  resolve(name, context, next) {
    if (!/^(@\/|\.)/.test(name) || context.parentURL?.includes("node_modules")) return next(name, context);
    const file = name.startsWith("@/") ? path.join(root, name.slice(2)) : fileURLToPath(new URL(name, context.parentURL));
    return next(pathToFileURL(fs.existsSync(`${file}.js`) ? `${file}.js` : file).href, context);
  },
});
const { buildHtml } = await import("../lib/studio/html.js");
const css = JSON.parse(fs.readFileSync(path.join(root, "lib/studio/templates.json"), "utf8")).css;

const base = process.env.GALLERY_URL ?? "http://localhost:3100";
const only = process.argv.slice(2);
const { items } = await (await fetch(`${base}/studio-library.json`)).json();
const screens = items.filter(({ id }) => id.startsWith("mobile-") && (!only.length || only.includes(id)));
const problems = [];

const browser = await chromium.launch({ channel: "chrome" });
// One context, so React and Tailwind are downloaded once.
const context = await browser.newContext({ viewport: { width: 390, height: 780 }, reducedMotion: "reduce" });
const jobs = screens.flatMap((item) => ["light", "dark"].map((theme) => [item, theme]));
await Promise.all([0, 1, 2, 3].map(async () => {
  for (let job; (job = jobs.shift()); ) {
    const [item, theme] = job;
    const page = await context.newPage();
    const report = (text) => problems.push(`${item.id} ${theme}: ${text}`);
    page.on("pageerror", (error) => report(error.message));
    page.on("console", (message) => message.type() === "error" && report(message.text()));
    const spec = { kind: "app", title: item.title, style: { accent: "violet", theme }, sections: [{ id: item.id, name: item.title, code: item.code, uses: item.uses }] };
    // Same address as the site, so its photos load.
    await page.route(`${base}/__screen`, (route) => route.fulfill({ contentType: "text/html", body: buildHtml(spec, css.violet) }));
    await page.goto(`${base}/__screen`);
    await page.locator("h1").first().waitFor({ state: "attached", timeout: 15000 }).catch(() => report("did not draw"));
    await page.waitForFunction(() => [...document.images].every((image) => image.complete), null, { timeout: 8000 }).catch(() => report("a photo did not load"));
    await page.waitForTimeout(600); // Tailwind writes its CSS just after the first draw
    const wide = await page.evaluate(() => Math.max(...[...document.querySelectorAll("main[data-app], main[data-app] > *")].map((node) => node.scrollWidth)) - innerWidth);
    if (wide > 0) report(`${wide}px wider than the phone`);
    await sharp(await page.screenshot()).resize({ width: 300 }).webp({ quality: 74 }).toFile(path.join(root, `public/gallery/${item.id}-${theme}.webp`));
    await page.close();
  }
}));
await browser.close();
console.log(`${screens.length} screens`);
if (problems.length) {
  console.error([...new Set(problems)].join("\n"));
  process.exitCode = 1;
}
