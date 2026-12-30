import assert from "node:assert/strict";
import { boxes, contrast, focused, logs, wait } from "./helpers.mjs";

const drop = async (p, name, type) => {
  const dataTransfer = await p.evaluateHandle(([n, t]) => { const d = new DataTransfer(); d.items.add(new File(["x"], n, { type: t })); return d; }, [name, type]);
  await p.locator("label").first().dispatchEvent("drop", { dataTransfer });
};
const resize = async (p) => {
  const width = async () => Math.round((await p.locator("#p1").boundingBox()).width);
  assert.equal(await width(), 300);
  const h = await p.getByRole("separator").boundingBox();
  await p.mouse.move(h.x, h.y + 90);
  await p.mouse.down();
  await p.mouse.move(h.x + 100, h.y + 90, { steps: 5 });
  await p.mouse.up();
  assert.equal(await width(), 400);
  await p.getByRole("separator").press("ArrowLeft");
  assert.equal(await width(), 350);
};
/** Opens the layer inside the modal; the first Escape closes only that layer, the second one the modal. */
const escapeOneByOne = (openIt, layer) => async (p) => {
  await wait(p);
  await openIt(p);
  await layer(p).first().waitFor();
  await p.keyboard.press("Escape");
  await layer(p).first().waitFor({ state: "hidden" });
  assert.deepEqual(await logs(p), []);
  await p.keyboard.press("Escape");
  await wait(p);
  assert.deepEqual(await logs(p), ["modal closed"]);
};

export const tests = {
  async "F1 NumberInput keeps 1. and - while typing in controlled mode"(p) {
    const input = p.getByRole("spinbutton");
    for (const text of ["1.5", "0.05", "-5"]) {
      await input.fill("");
      await input.pressSequentially(text);
      assert.equal(await input.inputValue(), text);
      assert.equal(await p.locator("output").innerText(), text);
    }
    await p.click("#reset");
    assert.equal(await input.inputValue(), "7");
    await input.fill("250");
    await input.blur();
    assert.equal(await input.inputValue(), "100");
  },
  async "F1free NumberInput still works uncontrolled"(p) {
    await p.getByLabel("Increase value").click();
    await p.getByRole("spinbutton").fill("1.5");
    assert.deepEqual(await logs(p), ["3", "1.5"]);
  },
  async "F2 FileUpload rejects dropped files outside accept"(p) {
    await drop(p, "photo.PNG", "image/png");
    await drop(p, "virus.exe", "application/x-msdownload");
    assert.deepEqual(await logs(p), ['files ["photo.PNG"]', 'error "virus.exe" is not an accepted file type']);
    assert.equal(await p.getByText("photo.PNG").count(), 1);
    await drop(p, "doc.pdf", "");
    assert.equal((await logs(p)).at(-1), 'files ["doc.pdf"]');
  },
  async "F3 PinInput spreads an autofilled code"(p) {
    const fill = (text) => p.locator("input").first().evaluate((el, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); }, text);
    await fill("123456");
    assert.equal(await boxes(p), "123456");
    assert.deepEqual(await logs(p), ["123456", "done 123456"]);
    await fill("654321");
    assert.equal(await boxes(p), "654321");
    await fill("67");
    assert.equal(await boxes(p), "754321");
  },
  async "F4 PinInput keeps every digit in its own box"(p) {
    const box = (i) => p.locator("input").nth(i);
    await box(1).click();
    await p.keyboard.press("Backspace");
    assert.equal(await boxes(p), "1_34");
    await p.keyboard.type("9");
    assert.equal(await boxes(p), "1934");
    for (let i = 3; i >= 0; i--) { await box(i).click(); await p.keyboard.press("Backspace"); }
    assert.equal(await boxes(p), "____");
    await box(2).click();
    await p.keyboard.type("7");
    assert.equal(await boxes(p), "__7_");
  },
  async "F5 Input allows a minus unless min is 0 or more"(p) {
    const read = async (i) => { await p.locator("input").nth(i).click(); await p.keyboard.type("-5"); return p.locator("input").nth(i).inputValue(); };
    assert.deepEqual([await read(0), await read(1)], ["-5", "5"]);
  },
  "D1 ResizablePanel resizes on a Server Component page": resize,
  "D1wrapped ResizablePanel resizes when wrapped": resize,
  async "D2 DataTable keeps the selected row after sorting"(p) {
    const ticked = () => p.locator("tbody tr").evaluateAll((rows) => rows.filter((r) => r.getAttribute("aria-selected") === "true").map((r) => r.innerText.trim()).join());
    // The input is visually hidden: a person clicks the box, which is its label.
    await p.locator("tbody tr").first().locator("label").click();
    assert.equal(await ticked(), "C");
    await p.locator("thead button", { hasText: "Name" }).click();
    assert.equal(await p.locator("tbody tr").first().innerText().then((t) => t.trim()), "A");
    assert.equal(await ticked(), "C");
  },
  async "D3 List nestedMode=always shows its children"(p) {
    assert.equal(await p.getByText("Child").count(), 1);
  },
  async "D3open List defaultExpanded starts open and can close"(p) {
    assert.equal(await p.getByText("Child").count(), 1);
    await p.getByText("Parent").click();
    await wait(p);
    assert.equal(await p.getByText("Child").count(), 0);
  },
  async "D4 Avatar shows a new src after a failed one"(p) {
    await p.getByText("AB").waitFor();
    await p.click("#fix");
    await wait(p);
    assert.equal(await p.locator('img[src="/good.svg"]').count(), 1);
  },
  async "D5 SwipeActions reacts to the first tap after a swipe"(p) {
    const cdp = await p.context().newCDPSession(p);
    const row = await p.locator("#row").boundingBox();
    const y = row.y + 30;
    const touch = (type, x) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: x === undefined ? [] : [{ x, y }] });
    await touch("touchStart", row.x + 250);
    for (let x = 240; x >= 100; x -= 20) await touch("touchMove", row.x + x);
    await touch("touchEnd");
    await wait(p, 500);
    await p.touchscreen.tap(row.x + 60, y);
    await wait(p, 500);
    await p.touchscreen.tap(row.x + 60, y);
    await wait(p, 500);
    assert.deepEqual(await logs(p), ["open right", "open null", "row"]);
  },
  async "D6 Image applies responsive width and height"(p) {
    const size = async (width) => { await p.setViewportSize({ width, height: 800 }); const b = await p.locator("img").locator("..").boundingBox(); return [b.width, b.height]; };
    assert.deepEqual([await size(448), await size(700), await size(1100)], [[200, 40], [200, 40], [400, 90]]);
  },
  async "P1 Select lets you type a space in the search"(p) {
    await p.getByRole("combobox").click();
    await wait(p);
    await p.keyboard.type("new d");
    assert.equal(await p.locator("input").inputValue(), "new d");
    await p.keyboard.press("Enter");
    assert.deepEqual(await logs(p), ["picked nd"]);
  },
  async "P2 Select shows which option the keyboard is on"(p) {
    const box = p.getByRole("combobox");
    await box.focus();
    await p.keyboard.press("Space");
    await wait(p);
    const active = async () => { const id = await box.getAttribute("aria-activedescendant"); return p.evaluate((i) => { const el = document.getElementById(i); return [el.innerText.trim(), [...el.parentElement.children].filter((o) => getComputedStyle(o).backgroundColor === getComputedStyle(el).backgroundColor).length]; }, id); };
    assert.deepEqual(await active(), ["New York", 1]);
    await p.keyboard.press("ArrowDown");
    await wait(p);
    assert.deepEqual(await active(), ["New Delhi", 1]);
    await p.keyboard.press("Space");
    assert.deepEqual(await logs(p), ["picked nd"]);
    await box.click();
    await p.getByRole("option", { name: "Paris" }).click();
    assert.equal((await logs(p)).at(-1), "picked p");
  },
  async "P3 FilterBar works inside a form"(p) {
    await p.getByRole("button", { name: /Name/ }).first().click();
    await p.locator("input").fill("abc");
    await p.keyboard.press("Enter");
    await wait(p);
    assert.deepEqual(await logs(p), ["abc"]);
    assert.equal(await p.locator("input").count(), 0);
  },
  async "P4 Combobox never picks from the previous search"(p) {
    await p.locator("input").click();
    await p.getByRole("option", { name: "New York" }).waitFor();
    await p.keyboard.type("par");
    await p.keyboard.press("Enter");
    assert.deepEqual(await logs(p), []);
    await p.getByRole("option", { name: "New York" }).waitFor({ state: "detached" });
    await p.keyboard.press("Enter");
    assert.deepEqual(await logs(p), ["picked p"]);
  },
  async "P5 DatePicker panel follows its field on scroll"(p) {
    const field = p.getByRole("button", { name: "Pick a date" });
    await field.click();
    const gap = async () => Math.round((await p.getByRole("dialog").boundingBox()).y - (await field.boundingBox()).y);
    const before = await gap();
    await p.evaluate(() => scrollTo(0, 100));
    // A busy WebKit can take a while to send the scroll event.
    for (let i = 0; i < 20 && (await gap()) !== before; i++) await wait(p, 100);
    assert.equal(await gap(), before);
  },
  async "N1 Wizard gives every step its own fields"(p) {
    await p.fill("#field", "Alice");
    await p.getByRole("button", { name: "Next" }).click();
    assert.equal(await p.inputValue("#field"), "");
  },
  async "N2 Wizard double-click moves one step and finishes once"(p) {
    const next = p.getByRole("button", { name: "Next" });
    await next.dblclick();
    await wait(p);
    await next.dblclick();
    await wait(p);
    assert.deepEqual(await logs(p), ["step 1", "step 2"]);
    await p.getByRole("button", { name: "Finish" }).dblclick();
    assert.deepEqual(await logs(p), ["step 1", "step 2", "finish"]);
    await p.getByRole("button", { name: "Back" }).click();
    assert.equal((await logs(p)).at(-1), "step 1");
  },
  async "N3 Tabs don't submit the form around them"(p) {
    await p.getByRole("tab", { name: "C" }).click();
    assert.deepEqual(await logs(p), ["tab 2"]);
  },
  async "N4 Tabs arrow keys move focus and skip disabled tabs"(p) {
    await p.getByRole("tab", { name: "A" }).focus();
    const seen = [];
    for (const key of ["ArrowRight", "ArrowRight", "ArrowRight", "ArrowLeft"]) { await p.keyboard.press(key); seen.push(await focused(p)); }
    assert.equal(seen.join(""), "CDAD");
    assert.equal(await p.getByText("panel d").count(), 1);
    assert.equal(await p.locator('[role=tab][tabindex="0"]').count(), 1);
  },
  "O1dropdown Escape closes the menu, then the modal": escapeOneByOne((p) => p.click("#menu"), (p) => p.getByRole("menuitem", { name: "Alpha" })),
  "O1select Escape closes the options, then the modal": escapeOneByOne((p) => p.getByRole("combobox").click(), (p) => p.getByRole("option")),
  "O1popover Escape closes the popover, then the modal": escapeOneByOne((p) => p.getByText("open it").click(), (p) => p.getByText("inside")),
  "O1date Escape closes the calendar, then the modal": escapeOneByOne((p) => p.getByText("open it").click(), (p) => p.getByRole("dialog", { name: "Choose date" })),
  "O1range Escape closes the range calendar, then the modal": escapeOneByOne((p) => p.getByText("open it").click(), (p) => p.getByRole("dialog").nth(1)),
  "O1combobox Escape closes the list, then the modal": escapeOneByOne((p) => p.getByPlaceholder("open it").click(), (p) => p.getByRole("option")),
  async "O1alert Escape on a forced choice leaves the modal open"(p) {
    await p.click("#ask");
    await p.getByText("Sure?").waitFor();
    await p.keyboard.press("Escape");
    await wait(p);
    assert.equal(await p.getByText("Sure?").count(), 1);
    assert.deepEqual(await logs(p), []);
  },
  async "O2 Dropdown works with the keyboard"(p) {
    await p.locator("#menu").focus();
    await p.keyboard.press("Enter");
    const seen = [await focused(p)];
    for (const key of ["ArrowDown", "ArrowDown", "ArrowUp", "Home", "End"]) { await p.keyboard.press(key); seen.push(await focused(p)); }
    assert.deepEqual(seen, ["Alpha", "Beta", "Alpha", "Beta", "Alpha", "Beta"]);
    await p.keyboard.press("Enter");
    assert.deepEqual(await logs(p), ["beta"]);
    assert.equal(await focused(p), "menu");
    await p.keyboard.press("Enter");
    await p.keyboard.press("Escape");
    assert.equal(await focused(p), "menu");
    await p.keyboard.press("Enter");
    await p.keyboard.press("Tab");
    assert.equal(await focused(p), "after");
  },
  async "O2modal Dropdown item can open a modal, and focus comes back"(p) {
    await p.click("#menu");
    await p.getByRole("menuitem").click();
    await wait(p);
    assert.equal(await focused(p), "x");
    await p.keyboard.press("Escape");
    await wait(p);
    assert.equal(await focused(p), "menu");
  },
  async "O3 Popover stays open for menus, selects and dialogs inside it"(p) {
    await p.click("#pop");
    await p.click("#menu");
    await p.getByRole("menuitem", { name: "Alpha" }).click();
    await wait(p);
    await p.click("#ask");
    await p.getByRole("button", { name: "Confirm" }).click();
    await wait(p);
    await p.getByRole("combobox").click();
    await p.getByRole("option", { name: "Paris" }).click();
    assert.deepEqual(await logs(p), ["alpha", "confirmed"]);
    assert.equal(await p.getByText("panel").count(), 1);
    await wait(p);
    await p.click("#outside");
    assert.equal(await p.getByText("panel").count(), 0);
  },
  async "O4 toast with a long link stays on a phone screen"(p) {
    await p.setViewportSize({ width: 390, height: 800 });
    await p.click("#toast");
    await wait(p, 700);
    const box = await p.getByText("https://example.com").evaluate((el) => { const range = document.createRange(); range.selectNodeContents(el); const r = range.getBoundingClientRect(); return [r.left, r.right]; });
    assert.ok(box[0] >= 0 && box[1] <= 390, String(box));
  },
  async "O5 dark toast descriptions read as well as their title"(p) {
    await p.click("#toast");
    await wait(p, 700);
    const colors = await p.evaluate(() => {
      const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
      const rgb = (css) => { c.fillStyle = css; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3); };
      return [...document.querySelectorAll('[role="region"] > *')].map((t) => [t, ...["Title", "Description"].map((text) => [...t.querySelectorAll("div")].find((d) => d.textContent === text))].map((el, i) => rgb(getComputedStyle(el)[i ? "color" : "backgroundColor"])));
    });
    assert.equal(colors.length, 4);
    for (const [bg, title, text] of colors) {
      assert.deepEqual(text, title);
      assert.ok(contrast(bg, text) >= 3, `contrast of ${text} on ${bg}`);
    }
  },
};
