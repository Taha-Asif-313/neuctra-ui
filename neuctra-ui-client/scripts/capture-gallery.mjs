// Takes the gallery card images in public/gallery from the built site.
//   npm run build && npx serve out -l 3100   (in another terminal)
//   npm i --no-save playwright && npm run gallery:capture [id ...]   (uses your installed Chrome)
import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";

const { items } = createRequire(import.meta.url)("../lib/gallery/items.js");
const base = process.env.GALLERY_URL ?? "http://localhost:3100";
const only = process.argv.slice(2);
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "gallery");
await fs.mkdir(out, { recursive: true });

const browser = await chromium.launch({ channel: "chrome" });
const problems = [];

async function shoot(context, item, theme, phone) {
  const page = await context.newPage();
  const report = (text) => problems.push(`${item.id} ${theme}: ${text}`);
  await page.route(/googletagmanager/, (route) => route.abort());
  page.on("pageerror", (error) => report(error.message));
  page.on("console", (message) => message.type() === "error" && !message.location().url.includes("googletagmanager") && report(message.text()));

  const resize = async (width, height, step) => {
    await page.setViewportSize({ width, height });
    // Photos on screen loaded (a hidden one never loads, so give up after 3s) and entrances finished.
    await page.waitForFunction(() => [...document.images].every((image) => image.complete || image.getBoundingClientRect().top > innerHeight), null, { timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(step === "check" ? 200 : 1200);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 1) report(`${overflow}px wider than a ${width}px screen`);
  };
  const save = async (suffix, width) => sharp(await page.screenshot()).resize({ width }).webp({ quality: 72 }).toFile(path.join(out, `${item.id}${suffix}-${theme}.webp`));
  // A tall window instead of fullPage, which can stitch large pages wrongly.
  const whole = async (width) => {
    await resize(width, 900);
    await resize(width, await page.evaluate(() => document.querySelector("[data-preview]").offsetHeight));
  };

  await page.goto(`${base}/preview/${item.id}`, { waitUntil: "load" });
  // Short blocks sit in the middle of their card.
  if (item.area === "blocks") await page.addStyleTag({ content: "[data-stage]{display:grid;grid-template-columns:minmax(0,1fr);align-content:safe center}" });
  if (phone) {
    if (item.area === "templates") {
      await whole(390);
      await save("-phone", 260);
    }
    await resize(375, 800, "check");
    return page.close();
  }
  await resize(1280, 800);
  // A footer can sit under a sample page.
  if (item.group === "Footers") await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await save("", 1040);
  if (item.area === "templates") {
    await whole(1280);
    await save("-full", 640);
  }
  await page.close();
}

const chosen = items.filter(({ id }) => !only.length || only.includes(id));
// Phone sizes get their own pass: Chrome can paint a phone-width page into a desktop screenshot taken beside it.
for (const phone of [false, true]) {
  await Promise.all(["light", "dark"].map(async (theme) => {
    // Reduced motion shows every animated section in its finished state.
    const context = await browser.newContext({ colorScheme: theme, reducedMotion: "reduce", viewport: { width: phone ? 390 : 1280, height: 800 } });
    // The site ignores the device theme and reads only the saved choice.
    await context.addInitScript((saved) => localStorage.setItem("theme", saved), theme);
    const jobs = [...chosen];
    const worker = async () => {
      for (let job = jobs.shift(); job; job = jobs.shift()) await shoot(context, job, theme, phone);
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
    await context.close();
  }));
}
await browser.close();

if (problems.length) {
  console.error([...new Set(problems)].join("\n"));
  process.exitCode = 1;
}
