import assert from "node:assert/strict";
import { colors, contrast, focused, logs, wait } from "./helpers.mjs";

const css = (locator, name) => locator.evaluate((el, n) => getComputedStyle(el)[n], name);
const tab = (p, name) => p.getByRole("tab", { name, exact: true });
const selected = (p) => p.locator('[role=tab][aria-selected="true"]').allInnerTexts();
const phone = (p) => p.setViewportSize({ width: 390, height: 700 });
const current = (p) => p.locator("[aria-current=location]").innerText();
const box = (p, selector) => p.locator(selector).boundingBox();
const y = (p, selector) => p.locator(selector).evaluate((el) => el.getBoundingClientRect().top);
const frame = async (p) => { const f = p.frameLocator("iframe"); await f.locator("p").waitFor(); return f; };
const setStorage = async (p, key, value) => { await p.evaluate(([k, v]) => localStorage.setItem(k, v), [key, value]); await p.reload(); };

export const tests = {
  async "N5 Tabs server HTML marks one tab active"(p) {
    assert.deepEqual(await selected(p), ["Tab 0"]);
    await p.click("#hydrate");
    await tab(p, "Tab 2").click();
    assert.deepEqual(await selected(p), ["Tab 2"]);
    assert.deepEqual(await logs(p), ["tab 2"]);
  },
  async "N5count Tabs with tabCount mark one tab active"(p) {
    assert.deepEqual(await selected(p), ["Tab 0"]);
  },
  async "N5server Tabs work with lazy references, wrappers and fragments"(p) {
    await tab(p, "C").click();
    assert.deepEqual(await selected(p), ["C"]);
    assert.equal(await p.getByRole("tabpanel").innerText(), "c");
  },
  async "N5html Tabs count through wrappers in server HTML"(p) {
    assert.deepEqual(await selected(p), ["C"]);
  },
  async "N6 Tabs drawer opens in full and closes"(p) {
    await phone(p);
    const trigger = p.locator("button[aria-expanded]");
    await trigger.click();
    assert.equal(await trigger.getAttribute("aria-expanded"), "true");
    assert.deepEqual(await selected(p), ["Tab 0"]);
    await p.keyboard.press("Escape");
    assert.equal(await p.getByRole("tab").count(), 0);
    await trigger.click();
    await p.mouse.click(200, 600);
    assert.equal(await p.getByRole("tab").count(), 0);
    await trigger.click();
    await tab(p, "Tab 2").click();
    assert.equal(await p.getByRole("tabpanel", { name: "Tab 2" }).innerText(), "panel 2");
    assert.equal(await focused(p), "Tab 2");
    await p.keyboard.press("Enter");
    await p.keyboard.press("Tab");
    await p.keyboard.press("ArrowDown");
    assert.equal(await focused(p), "Tab 1");
  },
  async "N7 Tabs scroll when there are too many"(p) {
    await tab(p, "Tab 19").click();
    const { x, width } = await tab(p, "Tab 19").boundingBox();
    assert.ok(x + width <= 1100, x);
    assert.ok(await p.getByRole("tablist").evaluate((el) => el.scrollLeft > 0 && el.scrollWidth > el.clientWidth));
  },
  async "N8 Tab follows its index prop"(p) {
    await p.click("#remove");
    await tab(p, "b").click();
    assert.equal(await p.getByRole("tabpanel").innerText(), "panel b");
  },
  async "N10 nested Tabs don't disturb the wraparound"(p) {
    await tab(p, "Tab 2").focus();
    await p.keyboard.press("ArrowRight");
    assert.deepEqual(await selected(p), ["Tab 0"]);
    assert.equal(await p.getByRole("tabpanel").innerText(), "panel 0");
  },
  async "N11 tabs and panels are linked"(p) {
    await tab(p, "Tab 1").click();
    const panel = p.getByRole("tabpanel", { name: "Tab 1" });
    assert.equal(await tab(p, "Tab 1").getAttribute("aria-controls"), await panel.getAttribute("id"));
  },
  async "N12 fullWidth stretches the tabs"(p) {
    assert.ok((await tab(p, "Tab 0").boundingBox()).width > 300);
  },
  async "N13 getThemeScript marks the page before React"(p) {
    await p.emulateMedia({ colorScheme: "dark" });
    await p.reload();
    await frame(p);
    const html = p.frameLocator("iframe").locator("html");
    assert.equal(await html.getAttribute("class"), "dark");
    assert.equal(await html.getAttribute("data-theme"), "dark");
  },
  async "N15 ThemeProvider doesn't repeat data-theme on its wrapper"(p) {
    assert.equal(await p.locator("#server [data-theme]").count(), 0);
  },
  async "N16 scoped and controlled themes leave the saved theme alone"(p) {
    for (const id of ["inner", "fixed", "own"]) await p.locator(`#${id} button`).click();
    assert.deepEqual(await logs(p), ["dark"]);
    await p.reload();
    assert.deepEqual(await p.locator("button").allInnerTexts(), ["outer light", "inner light", "fixed light", "own dark"]);
    await p.locator("#outer button").click();
    await p.reload();
    assert.equal(await p.locator("#outer").innerText(), "outer dark");
  },
  async "N17 a light preview is light in a dark page, its popover too"(p) {
    const light = async (locator) => { const [text, background] = await colors(locator); assert.ok(background[0] > 200 && text[0] < 110, `${text} on ${background}`); };
    await light(p.locator("#inner"));
    await p.locator("button[aria-expanded]").click();
    await light(tab(p, "Tab 1"));
  },
  async "N18 AppShell open menu does not freeze a desktop page"(p) {
    assert.equal(await p.evaluate(() => document.body.style.overflow), "");
    assert.deepEqual(await logs(p), ["open false"]);
    await phone(p);
    await p.getByRole("button", { name: "Open navigation" }).click();
    await p.getByRole("dialog").waitFor();
    assert.equal(await p.evaluate(() => document.body.style.overflow), "hidden");
    await p.setViewportSize({ width: 1100, height: 700 });
    await wait(p);
    assert.equal(await p.evaluate(() => document.body.style.overflow), "");
    await p.getByText("first").focus();
    assert.equal(await focused(p), "first");
  },
  async "N19 AppShell menu closes on a link, not on a menu inside it"(p) {
    await phone(p);
    await p.getByRole("button", { name: "Open navigation" }).click();
    const dialog = p.getByRole("dialog");
    await dialog.locator("button[aria-expanded]").click();
    await dialog.getByRole("tab", { name: "Tab 1" }).click();
    assert.equal(await dialog.count(), 1);
    await dialog.getByText("there").click();
    await dialog.waitFor({ state: "detached" });
    assert.deepEqual(await logs(p), ["route"]);
  },
  async "N20 AppShell gives a collapsed Sidebar's space to the page"(p) {
    const before = (await box(p, "aside")).width;
    await p.getByRole("button", { name: "Collapse sidebar" }).click();
    await wait(p);
    assert.equal(before, 256);
    assert.ok((await box(p, "aside")).width <= 66);
    await p.getByRole("button", { name: "Expand sidebar" }).click();
    await wait(p);
    assert.equal((await box(p, "aside")).width, 256);
  },
  async "N21 Breadcrumb and Sidebar clicks can replace the page load"(p) {
    await p.getByRole("link", { name: "Shop" }).click();
    await p.getByRole("link", { name: "Side" }).click();
    assert.deepEqual(await logs(p), ["shop", "a"]);
    assert.equal(await p.evaluate(() => location.hash), "#N21");
  },
  async "N22 TableOfContents starts at the first heading of a short page"(p) {
    await wait(p, 100);
    assert.equal(await current(p), "Go s1");
  },
  async "N22short TableOfContents keeps the clicked entry until the user scrolls"(p) {
    assert.equal(await current(p), "Go s1");
    await p.getByText("Go s3").click();
    await wait(p, 1200);
    assert.equal(await current(p), "Go s3");
    assert.deepEqual((await logs(p)).at(-1), "s3");
    await p.mouse.move(600, 400);
    await p.mouse.wheel(0, -5000);
    await wait(p, 600);
    assert.equal(await current(p), "Go s1");
  },
  async "N22box TableOfContents works in a scroll container"(p) {
    await wait(p, 100);
    assert.equal(await current(p), "Go s1");
    await p.getByText("Go s2").click();
    await wait(p, 1200);
    const shell = (await box(p, "aside")).y;
    assert.ok(Math.abs(await y(p, "#s2") - shell - 24) < 3, `${await y(p, "#s2")} ${shell}`);
    await p.mouse.move(700, 300);
    await p.mouse.wheel(0, 720);
    await wait(p, 600);
    assert.equal(await current(p), "Go s3");
  },
  async "N23 Wizard reports errors"(p) {
    await p.getByRole("button", { name: "Finish" }).click();
    await wait(p, 100);
    assert.deepEqual(await logs(p), ["error 500"]);
  },
  async "N23log Wizard logs errors nobody handles"(p) {
    const seen = p.waitForEvent("console");
    await p.getByRole("button", { name: "Finish" }).click();
    assert.equal((await seen).type(), "error");
  },
  async "N24 Wizard keeps the focus after a failed validation"(p) {
    await p.getByRole("button", { name: "Next" }).focus();
    await p.keyboard.press("Enter");
    await wait(p, 500);
    assert.equal(await focused(p), "Next");
  },
  async "N25 Progress animates without the package's style.css"(p) {
    await p.evaluate(() => document.querySelectorAll("link[rel=stylesheet]").forEach(({ sheet }) => {
      const i = [...sheet.cssRules].findIndex((rule) => rule.name === "progress-indeterminate");
      if (i >= 0) sheet.deleteRule(i);
    }));
    const bar = p.getByRole("progressbar").locator("div");
    const left = await css(bar, "marginLeft");
    await wait(p, 300);
    assert.notEqual(await css(bar, "marginLeft"), left);
  },
  async "N26 Progress names the progressbar and survives max 0"(p) {
    const bar = p.getByRole("progressbar", { name: "Upload" });
    assert.equal(await bar.getAttribute("aria-valuetext"), "half");
    assert.equal(await p.locator("#bar").getAttribute("aria-label"), null);
    assert.equal(await p.getByText("0%").innerText(), "0%");
  },
  async "N27 Skeleton follows size classes and line height"(p) {
    const size = async (id) => { const b = await box(p, id); return [b.width, b.height]; };
    assert.deepEqual([await size("#a"), await size("#b"), await size("#c"), await size("#d")], [[128, 32], [64, 64], [40, 40], [50, 96]]);
    assert.equal((await box(p, "#e > div >> nth=1")).height, 30);
  },
  async "N28 Text follows className and color"(p) {
    for (const name of ["red", "muted"]) assert.equal(await css(p.getByText(name, { exact: true }), "color"), await css(p.getByText(`ref ${name}`), "color"));
  },
  async "N29 AnnouncementBar stays away without a closing animation"(p) {
    const top = await y(p, "#below");
    await p.getByRole("button", { name: "Dismiss announcement" }).click();
    await p.addInitScript(() => {
      window.seen = [];
      const look = () => { const el = document.querySelector("#below"); if (el) window.seen.push(el.getBoundingClientRect().top); requestAnimationFrame(look); };
      requestAnimationFrame(look);
    });
    await p.reload();
    await wait(p);
    const seen = await p.evaluate(() => [...new Set(window.seen)]);
    assert.equal(seen.length, 1);
    assert.ok(seen[0] < top);
  },
  async "N29server AnnouncementBar is hidden before React loads"(p) {
    assert.equal(await (await frame(p)).getByText("News").isVisible(), true);
    await setStorage(p, "bar", "dismissed");
    assert.equal(await (await frame(p)).getByText("News").isVisible(), false);
  },
  async "N29hydrate AnnouncementBar hydrates cleanly"(p) {
    await p.click("#hydrate");
    await p.getByRole("button", { name: "Dismiss announcement" }).click();
    await p.getByText("News").waitFor({ state: "detached" });
    assert.equal(await p.locator("#server script").count(), 0);
    await p.reload();
    await p.click("#hydrate");
    await p.getByText("News").waitFor({ state: "detached" });
    assert.deepEqual(await logs(p), []);
  },
  async "N30 text meets 4.5:1 in both themes"(p) {
    for (const theme of ["light", "dark"]) {
      await p.evaluate((t) => document.documentElement.classList.toggle("dark", t === "dark"), theme);
      await wait(p, 400);
      for (const el of await p.getByText(/^t-/).all()) {
        const ratio = contrast(...(await colors(el)));
        assert.ok(ratio >= 4.5, `${theme} ${await el.textContent()}: ${ratio.toFixed(2)}`);
      }
    }
  },
  async "N33 ThemeToggleButton says one thing"(p) {
    const button = p.getByRole("button", { name: "Switch to light mode" });
    assert.equal(await button.getAttribute("aria-pressed"), null);
    assert.equal(await p.getByRole("button", { name: "Switch theme" }).count(), 1);
    await p.click("#hydrate");
    await p.getByRole("button", { name: "Switch to dark mode" }).waitFor();
  },
  async "N34 disableTransitionOnChange works on a wrapper"(p) {
    await p.locator("#inner button").click();
    await wait(p, 50);
    const background = (await colors(p.locator("#slow")))[1];
    assert.ok(background[0] < 40, background);
  },
  async "N35 AppShell keeps Shift+Tab in the panel"(p) {
    await phone(p);
    await p.getByRole("button", { name: "Open navigation" }).click();
    await wait(p);
    await p.mouse.click(100, 500);
    await p.keyboard.press("Shift+Tab");
    assert.ok(await p.evaluate(() => document.querySelector("[role=dialog]").contains(document.activeElement)));
  },
  async "N36 server HTML does not depend on reduced motion"(p) {
    const [html] = await logs(p);
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.reload();
    assert.equal((await logs(p))[0], html);
  },
  async "N37 AppShell has one main landmark"(p) {
    assert.equal(await p.locator("main").count(), 1);
    assert.equal(await p.locator("#main-content").count(), 1);
    assert.equal(await p.locator("#mine").innerText(), "nested");
  },
  async "N38 Accordion open state stays with its item"(p) {
    const open = () => p.locator('button[aria-expanded="true"]').allInnerTexts();
    assert.deepEqual(await open(), ["one"]);
    await p.click("#filter");
    assert.deepEqual(await open(), []);
    await p.getByRole("button", { name: "three" }).click();
    assert.deepEqual(await open(), ["three"]);
  },
  async "N39 Accordion lets menus stick out of an open panel"(p) {
    const hit = () => p.locator("#menu").evaluate((el) => { const r = el.getBoundingClientRect(); return document.elementFromPoint(r.x + 5, r.y + r.height / 2) === el; });
    assert.equal(await p.locator("[inert] a").count(), 1);
    await p.getByRole("button", { name: "head" }).click();
    await wait(p, 500);
    assert.equal(await hit(), true);
    await p.getByRole("button", { name: "head" }).click();
    await wait(p, 500);
    assert.equal(await hit(), false);
  },
  async "N42 Wizard scrolls to the new step"(p) {
    await p.getByRole("button", { name: "Next" }).click();
    await wait(p);
    const top = await y(p, "h3");
    assert.ok(top >= 0 && top < 800, top);
  },
  async "N43 Callout can be shown again"(p) {
    await p.getByRole("button", { name: "Dismiss" }).click();
    assert.equal(await p.getByText("err1").count(), 0);
    await p.click("#again");
    assert.equal(await p.getByText("err2").count(), 1);
  },
  async "N44 Breadcrumb ellipsis uses the separator and is announced"(p) {
    assert.equal((await p.locator("ol").innerText()).replace(/\s+/g, " "), "a / 2 more / d");
  },
  async "N44plain Breadcrumb label alone is plain text"(p) {
    assert.equal(await p.getByRole("button").count(), 0);
    assert.equal(await p.getByText("plain").count(), 1);
  },
  async "N45 Container follows className"(p) {
    const [a, b] = [await box(p, "#a"), await box(p, "#b")];
    assert.equal(Math.round(a.width), 526);
    assert.equal(b.x, 40);
  },
  async "N46 Spinner follows the text colour"(p) {
    const ring = (i) => p.getByRole("status").nth(i).locator("span").first();
    assert.equal(await css(ring(0), "borderBottomColor"), "rgb(1, 2, 3)");
    assert.equal(await css(ring(1), "borderBottomColor"), "rgb(255, 255, 255)");
  },
  async "N48 Badge remove button has a 24px target"(p) {
    for (const size of ["sm", "md", "lg"]) {
      const { x, y, width, height } = await p.getByRole("button", { name: `Remove ${size}` }).boundingBox();
      await p.mouse.click(x + width / 2 + 11.5, y + height / 2 - 11.5);
    }
    assert.deepEqual(await logs(p), ["sm", "md", "lg"]);
  },
  async "N49 Badge takes a name, id, ref and dot colour"(p) {
    const badge = p.getByRole("button", { name: "Star" });
    await badge.click();
    await badge.press("Enter");
    assert.deepEqual(await logs(p), ["click", "click"]);
    assert.equal(await p.locator("output").innerText(), "b1");
    assert.equal(await css(p.locator(".dot"), "backgroundColor"), "rgb(1, 2, 3)");
  },
  async "N50 Stepper and Timeline say what is done"(p) {
    assert.equal(await p.getByRole("list").count(), 3);
    assert.equal(await p.getByRole("listitem").count(), 7);
    assert.equal(await p.getByText("(completed)").count(), 3);
    assert.equal(await p.getByRole("heading", { name: "t2 (in progress)" }).count(), 1);
  },
  async "N51 headings take a level"(p) {
    assert.deepEqual(await p.getByRole("heading", { level: 2 }).allInnerTexts(), ["card", "empty", "wiz", "time"]);
  },
  async "N52 Divider label is outside the separator"(p) {
    assert.equal(await p.getByRole("separator").count(), 1);
    assert.equal(await p.getByRole("separator").innerText(), "");
    assert.equal(await p.getByText("OR").count(), 1);
  },
  async "N53 two Tabs keep their own duration"(p) {
    assert.deepEqual([await css(p.locator(".first [role=tabpanel]"), "animationDuration"), await css(p.locator(".second [role=tabpanel]"), "animationDuration")], ["0.1s", "0.9s"]);
  },
  async "N54 SkipLink follows href and keeps the history state"(p) {
    for (const link of ["skip", "Go mine"]) {
      await p.evaluate(() => { document.activeElement.blur(); history.replaceState({ key: 1 }, ""); });
      await p.getByRole("link", { name: link }).focus();
      await p.keyboard.press("Enter");
      assert.equal(await focused(p), "mine");
      assert.deepEqual(await p.evaluate(() => history.state), { key: 1 });
    }
  },
  async "N56 Tab and Accordion style props work"(p) {
    assert.deepEqual([await css(tab(p, "Tab 0"), "opacity"), await css(tab(p, "Tab 1"), "opacity"), await css(tab(p, "Tab 1"), "letterSpacing")], ["0.5", "0.4", "3px"]);
    const item = p.locator(".item");
    assert.deepEqual([await css(item, "borderTopColor"), await css(item, "borderTopLeftRadius"), await css(item, "boxShadow")], ["rgb(1, 2, 3)", "20px", "rgb(1, 2, 3) 0px 0px 0px 2px"]);
  },
  async "N32 getThemeScript escapes the storage key"(p) {
    const html = await p.evaluate(() => window.script);
    assert.ok(!html.includes("</script>"));
  },
};
