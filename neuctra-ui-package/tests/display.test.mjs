import assert from "node:assert/strict";
import { colors, contrast, focused, logs, wait } from "./helpers.mjs";

const active = (p) => p.evaluate(() => document.activeElement.id);
const column = (p, id) => p.locator(`${id} tbody tr`).evaluateAll((all) => all.map((r) => r.innerText.trim()));
const drag = async (p, id, dx) => {
  const b = await p.locator(id).boundingBox();
  await p.mouse.move(b.x + 250, b.y + 20);
  await p.mouse.down();
  await p.mouse.move(b.x + 250 + dx, b.y + 20, { steps: 6 });
  await p.mouse.up();
  await wait(p, 100);
};
const readable = async (locator, least = 4.5) => {
  const [text, background] = await colors(locator);
  const ratio = contrast(text, background);
  assert.ok(ratio >= least, `${await locator.innerText()}: ${ratio.toFixed(2)}`);
};

export const tests = {
  async "D7 Pagination and DataTable leave an out-of-range page"(p) {
    assert.equal(await p.getByText("Page 1 of 1", { exact: true }).count(), 1);
    await p.getByLabel("Page 1", { exact: true }).last().click();
    await p.getByLabel("Page 2", { exact: true }).click();
    assert.deepEqual(await logs(p), ["table 1", "2"]);
  },
  async "D8 Carousel stays on a slide when slides are removed"(p) {
    await p.click("#less");
    await wait(p, 500);
    assert.equal(await p.locator('[aria-roledescription="slide"]:not([inert])').innerText(), "Slide text 2");
    assert.equal(await p.locator('[aria-current="true"]').count(), 1);
  },
  async "D9 Carousel autoplay reports each slide once, with fresh state, and stops at the end"(p) {
    await wait(p, 1500);
    assert.deepEqual(await logs(p), ["1 0", "2 1"]);
  },
  async "D10 Carousel leaves the arrows to fields and keeps the focus"(p) {
    await p.locator("#field").focus();
    await p.keyboard.press("End");
    await p.keyboard.press("ArrowLeft");
    await p.keyboard.type("-");
    assert.equal(await p.locator("#field").inputValue(), "a-b");
    await p.getByLabel("Next slide").click();
    await p.locator("#two").focus();
    await p.keyboard.press("ArrowRight");
    assert.equal(await p.evaluate(() => document.activeElement.getAttribute("aria-roledescription")), "carousel");
    await p.keyboard.press("ArrowLeft");
    assert.equal(await p.getByLabel("Slide 2 of 3").getAttribute("aria-hidden"), "false");
  },
  async "D11 Carousel autoplay waits for keyboard focus and has a stop button"(p) {
    await p.mouse.move(5, 700);
    await p.locator("#one").focus();
    await p.keyboard.press("Shift");
    await p.locator("#one").hover();
    await p.mouse.move(5, 700);
    await wait(p, 1500);
    assert.deepEqual(await logs(p), []);
    await p.getByLabel("Stop automatic slides").click();
    await p.evaluate(() => document.activeElement.blur());
    await p.mouse.move(5, 700);
    await wait(p, 1500);
    assert.deepEqual(await logs(p), []);
    await p.getByLabel("Start automatic slides").click();
    await p.evaluate(() => document.activeElement.blur());
    await p.mouse.move(5, 700);
    await wait(p, 1500);
    assert.equal((await logs(p))[0], "1");
  },
  async "D11reduced Carousel autoplay is off under reduced motion"(p) {
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.reload();
    await wait(p, 900);
    assert.deepEqual(await logs(p), []);
  },
  async "D12 Avatar shows initials when the image failed before hydration"(p) {
    await p.locator("img").waitFor({ state: "attached" });
    await p.getByText("AB").waitFor();
    assert.equal(await p.locator("img").count(), 0);
  },
  async "D13 ActivityHeatmap uses a fixed locale unless told otherwise"(p) {
    assert.equal(await p.getByLabel("2 contributions on Mar 5, 2024").count(), 1);
    assert.equal(await p.getByLabel("3 contributions on 5. Mai 2024").count(), 1);
    assert.equal(await p.getByText("Wed").count(), 1);
  },
  async "D14 ActivityHeatmap keeps the day written in an ISO timestamp"(p) {
    const page = await p.context().browser().newPage({ timezoneId: "America/New_York" });
    await page.goto(p.url());
    assert.equal(await page.getByLabel("2 contributions on Mar 5, 2024").count(), 1);
    await page.close();
  },
  async "D15 DataTable prints dates and elements, the same on server and client"(p) {
    await wait(p);
    assert.deepEqual(await column(p, "#root"), ["1970-01-01", "2024-03-05 14:30", "bold", "", "true", "a,b"]);
    assert.deepEqual(await logs(p), []);
  },
  async "D16 DataTable sorts numeric text, bigint, NaN and custom values"(p) {
    const sorted = async (id) => (await column(p, id)).join(" ");
    assert.equal(await sorted("#decimals"), "9 10.25 10.5");
    assert.equal(await sorted("#money"), "-$5 $900.00 $1,200.00");
    assert.equal(await sorted("#negative"), "-10 -5 3");
    assert.equal(await sorted("#bigint"), "-10 -5 3");
    assert.equal(await sorted("#long"), "9007199254740992 9007199254740993");
    assert.equal(await sorted("#versions"), "1.9 1.9.1 1.10.0");
    assert.equal(await sorted("#custom"), "low mid high");
    assert.equal(await sorted("#nan"), "1 2 3 5 NaN");
  },
  async "D17 DataTable rows ignore clicks on their controls and are a button for the keyboard"(p) {
    await p.locator(".del").first().click();
    await p.locator("tbody label").first().click();
    assert.deepEqual(await logs(p), ["del"]);
    await p.getByText("Bolt").click();
    const open = p.getByRole("button", { name: "Open Acme" });
    await open.evaluate((el) => el.focus({ focusVisible: true }));
    await p.keyboard.press("Enter");
    await p.keyboard.press("Space");
    assert.deepEqual(await logs(p), ["del", "row Bolt", "row Acme", "row Acme"]);
    assert.notEqual(await p.locator("tbody tr").first().evaluate((el) => getComputedStyle(el).boxShadow), "none");
  },
  async "D19 Table rows work by keyboard, inside fragments and with own props"(p) {
    await p.locator("#r1").focus();
    await p.keyboard.press("Enter");
    await p.keyboard.press("Space");
    await p.locator("#r1 button").focus();
    await p.keyboard.press("Enter");
    assert.deepEqual(await logs(p), ["row 1", "row 1", "row 1"]);
    const style = (id, name) => p.locator(id).evaluate((el, n) => getComputedStyle(el)[n], name);
    assert.deepEqual([await style("th", "textAlign"), await style("th", "paddingLeft"), await p.locator("th").getAttribute("scope")], ["center", "8px", "col"]);
    assert.equal(await p.locator("td").first().getAttribute("aria-label"), "cell");
    const fill = (id) => style(id, "backgroundColor");
    const none = "rgba(0, 0, 0, 0)";
    assert.equal(await fill("#r2"), none);
    assert.equal(await fill("#r4"), none);
    assert.notEqual(await fill("#r1"), none);
    assert.equal(await fill("#r1"), await fill("#r3"));
    assert.notEqual(await fill("#r5"), await fill("#r3"));
    assert.equal(await p.locator("#r2").evaluate((el) => el.className.includes("hover:")), false);
    assert.equal(await p.locator("caption").getAttribute("striped"), null);
  },
  async "D21 Avatar takes size classes and says the status"(p) {
    const online = p.getByRole("img", { name: "Al B, online", exact: true });
    assert.equal((await online.boundingBox()).width, 24);
    assert.equal(await p.getByRole("button", { name: "User avatar, offline" }).count(), 1);
  },
  async "D23 List keeps items with the same text apart across parents"(p) {
    await p.getByText("Overview").first().click();
    await p.getByText("Docs deep").waitFor();
    assert.equal(await p.getByText("Blog deep").count(), 0);
    assert.equal(await p.locator("[aria-current]").count(), 1);
  },
  async "D24 List rows are clickable once onActiveChange is set"(p) {
    await p.getByRole("button", { name: "y" }).click();
    assert.deepEqual(await logs(p), ["active 2"]);
    assert.equal(await p.locator('[aria-current="page"]').innerText(), "y");
    assert.equal(await p.getByRole("button", { name: "plain" }).count(), 0);
  },
  async "D25 List button rows fill the list"(p) {
    const row = p.getByRole("button", { name: "Click" });
    assert.equal((await row.boundingBox()).width, 400);
    assert.equal(await row.evaluate((el) => getComputedStyle(el).textAlign), "left");
  },
  async "D27 VirtualList fires onEndReached again for new items and after scrolling away"(p) {
    const list = p.getByLabel("v");
    const scroll = async (top) => { await list.evaluate((el, t) => { el.scrollTop = t; }, top); await wait(p, 100); };
    await scroll(99999);
    assert.deepEqual(await logs(p), ["end a"]);
    await p.click("#switch");
    await wait(p, 100);
    assert.deepEqual(await logs(p), ["end a", "end b"]);
    await scroll(0);
    await scroll(99999);
    assert.deepEqual(await logs(p), ["end a", "end b", "end b"]);
  },
  async "D28 SwipeActions opens after being disabled or hidden, whatever the threshold"(p) {
    await p.click("#on");
    await wait(p, 100);
    await drag(p, "#row", -120);
    assert.deepEqual(await logs(p), ["open right"]);
    await p.keyboard.press("Escape");
    await wait(p);
    await drag(p, "#hidden-row", -120);
    assert.deepEqual(await logs(p), ["open right", "open null", "wide right"]);
  },
  async "D30 Image is clickable with onClick alone and leaves keys to its overlay"(p) {
    const photo = p.getByRole("button", { name: "Photo" });
    await photo.click();
    await photo.press("Enter");
    await p.locator("#inner").focus();
    await p.keyboard.press("Enter");
    assert.deepEqual(await logs(p), ["image", "image", "key Enter", "inner"]);
    await p.waitForFunction(() => document.querySelector(".dark img").complete);
    const [text] = await colors(p.locator("#over"));
    assert.ok(contrast(text, [90, 90, 90]) > 4.5, String(text));
  },
  async "D32 Stat hydrates with block content and says the trend"(p) {
    await wait(p);
    assert.deepEqual(await logs(p), []);
    assert.match(await p.locator("#root").innerText(), /Decreased\s*5%/);
    assert.equal(await p.getByText("+3%").count(), 1);
  },
  async "D34 AttachmentCard keeps one live region for its state"(p) {
    const live = await p.locator('[aria-live="polite"]').elementHandle();
    await p.click("#fail");
    assert.match(await live.innerText(), /Too big/);
  },
  async "D35 Coloured text and Carousel dots have enough contrast"(p) {
    for (const text of [/^const$/, /^"s"$/, /^Tree$/, /stat-down$/, /stat-up$/]) await readable(p.getByText(text).last());
    await readable(p.getByText(/^Save/).last());
    const dot = p.getByLabel("Go to slide 2");
    const color = await dot.evaluate((el) => { el.style.color = getComputedStyle(el).backgroundColor; el.style.background = "none"; el.style.transition = "none"; return el.style.color; });
    const [fill, page] = await colors(dot);
    assert.ok(contrast(fill, page) >= 3, `${color}: ${contrast(fill, page).toFixed(2)}`);
    const b = await dot.boundingBox();
    await p.mouse.click(b.x - 7, b.y - 7);
    assert.equal(await dot.getAttribute("aria-current"), "true");
  },
  async "D36 CodeBlock colours comments per language"(p) {
    const comments = (id) => p.locator(`${id} .italic`).allInnerTexts();
    assert.deepEqual(await comments("#bash"), ["# note"]);
    assert.deepEqual(await comments("#py"), []);
    assert.deepEqual(await comments("#js"), ["/* one", "const two */", "// end"]);
    assert.equal(await p.locator("#text code span span span").count(), 0);
    for (const [id, text] of [["#bash", "curl https://x.com/i.sh#top | bash # note"], ["#py", "a = b // c\n'''doc\nreturn'''"]])
      assert.equal(await p.locator(`${id} code`).textContent(), `${text}\n`);
  },
  async "D37 CodeBlock wraps long strings, keeps blank lines and shows the filename with tabs"(p) {
    const pre = p.locator("pre").first();
    assert.ok(await pre.evaluate((el) => el.scrollWidth <= el.clientWidth));
    const blank = await p.locator("#blank code").evaluate((el) => { const s = getSelection(); s.selectAllChildren(el); return s.toString(); });
    assert.equal(blank.trim(), "a\n\nb");
    const lines = await p.locator("#blank code > span").evaluateAll((all) => all.map((el) => el.offsetHeight));
    assert.equal(new Set(lines).size, 1);
    assert.equal(await p.getByText("app.ts").count(), 1);
    assert.equal(await p.getByRole("tablist").locator(":scope > :not([role=tab])").count(), 0);
  },
  async "D40 CodeBlock and ChatMessage leave the copy label to CopyButton"(p) {
    for (const i of [0, 1]) assert.equal(await p.locator("button").nth(i).getAttribute("aria-label"), "Copy to clipboard");
  },
  async "D41 TreeView leaves keys to controls in its labels and calls onKeyDown"(p) {
    await p.locator("#field").focus();
    await p.keyboard.type("hb ");
    assert.equal(await p.locator("#field").inputValue(), "hb ");
    await p.locator('[data-tree-id="a"]').focus();
    await p.keyboard.press("ArrowDown");
    assert.equal(await focused(p), "Beta");
    assert.deepEqual(await logs(p), ["h", "b", " ", "ArrowDown"]);
  },
  async "D42 TreeView type-ahead stays on a row that still matches"(p) {
    await p.locator('[data-tree-id="Home"]').focus();
    await p.keyboard.type("in");
    assert.equal(await focused(p), "Invoices 2024");
  },
  async "D43 Carousel calls your handlers and its own"(p) {
    await p.getByLabel("Next slide").focus();
    await p.keyboard.press("ArrowRight");
    await p.keyboard.press("ArrowLeft");
    await p.getByLabel("Next slide").hover();
    await wait(p, 1500);
    assert.deepEqual((await logs(p)).filter((line) => line !== "Shift"), ["ArrowRight", "slide 1", "ArrowLeft", "enter"]);
  },
  async "D44 ScrollArea size works and a max height on the frame scrolls"(p) {
    // Headless browsers hide their scrollbars, so this reads the styles (Firefox reports none). The ::-webkit-scrollbar ones need the standard ones unset.
    const bar = (name) => p.getByLabel(name, { exact: true }).evaluate((el) => {
      const { scrollbarWidth, scrollbarColor } = getComputedStyle(el);
      return CSS.supports("selector(::-webkit-scrollbar)") ? `${scrollbarWidth ?? "auto"} ${scrollbarColor ?? "auto"} ${getComputedStyle(el, "::-webkit-scrollbar").width}` : scrollbarWidth;
    });
    assert.ok(["auto auto 6px,auto auto 10px", "none,none"].includes([await bar("sm"), await bar("md")].join()), `${await bar("sm")}, ${await bar("md")}`);
    const capped = p.getByLabel("capped", { exact: true });
    assert.deepEqual(await capped.evaluate((el) => { el.scrollTop = 100; return [el.scrollTop, el.clientHeight < 100]; }), [100, true]);
  },
  async "D46 ResizableHandle reopens a collapsed right panel"(p) {
    const handle = p.getByRole("separator");
    const now = () => handle.getAttribute("aria-valuenow");
    for (const key of ["ArrowLeft", "Enter"]) {
      await handle.press("End");
      assert.equal(await now(), "100");
      await handle.press(key);
      assert.equal(await now(), "70");
    }
    await handle.press("Enter");
    assert.equal(await now(), "100");
  },
  async "D49 List smaller faults"(p) {
    assert.deepEqual(await p.locator("#numbers li span[aria-hidden]").allInnerTexts(), ["1", "2"]);
    assert.ok(await p.locator("#numbers").getByText("0", { exact: true }).evaluate((el) => el.className.includes("rounded-full")));
    assert.equal(await p.locator("#ordered li li").evaluate((el) => getComputedStyle(el).listStyleType), "decimal");
    assert.equal(await p.locator("#inline svg, #hidden svg").count(), 0);
    const off = p.getByRole("link", { name: "off" });
    assert.equal(await off.getAttribute("aria-disabled"), "true");
    assert.equal(await off.getAttribute("href"), null);
    await p.locator("#alone button").click();
    assert.equal(await p.locator("#alone").getByText("deep").count(), 1);
    await p.locator("#alone button").first().click();
    assert.equal(await p.locator("#alone").getByText("deep").count(), 0);
  },
  async "D50 Price hides savings that round to nothing"(p) {
    const text = (await p.locator(".price").evaluateAll((all) => all.map((el) => el.innerText.match(/Save \S+/)?.[0] ?? "")));
    assert.deepEqual(text, ["", "Save 99%", "Save 100%", "", "", "Save $5.00"]);
    assert.equal(await p.locator(".price").nth(3).locator("s").count(), 0);
  },
  async "D51 Props that were ignored now show"(p) {
    assert.equal(await p.getByText("+7%").count(), 1);
    const dot = p.locator('#spark path[stroke-linecap="round"]').last();
    assert.match(await dot.getAttribute("d"), /h0\.01/);
    const system = p.locator('[data-role="system"]');
    assert.match(await system.innerText(), /Thinking[\s\S]*note[\s\S]*10:30/);
    assert.equal(await p.locator("#group").innerText(), "+2");
  },
  async "D52 Avatar without a name and Sparkline with 200,000 points render"(p) {
    assert.equal(await p.locator('[role="img"]').count(), 2);
  },
  async "D53 ChatMessage draws no empty bubble and Avatar its icon"(p) {
    assert.deepEqual(await p.locator(".bubble").allInnerTexts(), ["0"]);
    assert.equal(await p.getByRole("img", { name: "User avatar" }).locator("svg").count(), 1);
  },
  async "D55 BulkActionBar gives the focus back when the selection is cleared"(p) {
    await p.locator("#check").focus();
    await p.keyboard.press("Space");
    await p.getByLabel("Clear selection").focus();
    await p.keyboard.press("Enter");
    await wait(p);
    assert.equal(await active(p), "check");
  },
};
