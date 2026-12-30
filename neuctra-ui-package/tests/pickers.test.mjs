import assert from "node:assert/strict";
import { colors, contrast, focused, logs, wait } from "./helpers.mjs";

const button = (p, name) => p.getByRole("button", { name });
const combo = (p, name) => p.getByRole("combobox", { name });
const day = (p, name) => button(p, new RegExp(`${name}, 2026`));
const month = (p, name) => p.getByText(name, { exact: true }).first();
const active = (p) => p.evaluate(() => { const el = document.activeElement; return el.getAttribute("aria-label") ?? el.innerText; });
const onDay = (p, name) => p.waitForFunction(([source]) => new RegExp(source).test(document.activeElement.getAttribute("aria-label")), [name.source]);
/** Enter as an input method sends it while a word is being composed. */
const composeEnter = (locator) => locator.evaluate((el) => el.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true, isComposing: true })));
const times = async (p, name) => {
  await button(p, name).click();
  const all = await p.getByRole("option").allInnerTexts();
  await p.keyboard.press("Escape");
  return all;
};
const border = (locator) => locator.evaluate((el) => {
  const c = document.createElement("canvas").getContext("2d");
  c.fillStyle = getComputedStyle(el).borderTopColor;
  c.fillRect(0, 0, 1, 1);
  return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3);
});

export const tests = {
  async "P6 Escape closes the time list, then the date panel, then the modal"(p) {
    await button(p, /When/).click();
    await button(p, /^Time/).click();
    await p.getByRole("listbox").waitFor();
    await wait(p);
    await p.keyboard.press("Escape");
    await p.getByRole("listbox").waitFor({ state: "detached" });
    assert.equal(await button(p, "Done").count(), 1);
    await p.keyboard.press("Escape");
    await button(p, "Done").waitFor({ state: "detached" });
    assert.deepEqual(await logs(p), []);
    await p.keyboard.press("Escape");
    await wait(p);
    assert.deepEqual(await logs(p), ["modal closed"]);
  },
  async "P6palette Escape closes the palette, not the modal under it"(p) {
    await wait(p);
    await p.keyboard.press("Control+k");
    await p.getByPlaceholder("Type a command").waitFor();
    await p.keyboard.press("Escape");
    await p.getByPlaceholder("Type a command").waitFor({ state: "detached" });
    assert.deepEqual(await logs(p), []);
  },
  async "P7 pickers hydrate when the server has another locale and time zone"(p) {
    await wait(p, 700);
    const [before, after] = [...await logs(p)];
    assert.match(before, /^height \d+/);
    assert.equal(after, before);
    assert.equal((await logs(p)).length, 2);
    assert.equal(await p.getByText("server").count(), 0);
    assert.deepEqual(await p.locator("input").evaluateAll((all) => all.map((el) => el.value)), ["2026-06-10", "14:30", "2026-06-10T14:30", "2026-06-10", "par"]);
    assert.equal(await p.locator('[aria-current="date"]').count(), 1);
  },
  async "P8 DateRangePicker always has a day for the keyboard and skips disabled ones"(p) {
    await button(p, /Stay/).click();
    const stops = p.locator('[data-day][tabindex="0"]:not(:disabled)');
    assert.equal(await stops.count(), 1);
    await day(p, "June 12").focus();
    await p.keyboard.press("ArrowRight");
    await onDay(p, /June 15/);
    await p.keyboard.press("PageUp");
    await onDay(p, /May 15/);
    await p.keyboard.press("Home");
    await onDay(p, /May 11/);
    await p.keyboard.press("ArrowLeft");
    await onDay(p, /May 8/);
  },
  async "P9 DateTimePicker keeps the time inside minDate and maxDate"(p) {
    await button(p, /later/).click();
    assert.equal(await button(p, /^Time/).isDisabled(), true);
    await p.keyboard.press("Escape");
    await button(p, "Done").waitFor({ state: "detached" });
    await button(p, /limits/).click();
    await day(p, "June 10").click();
    await day(p, "June 12").click();
    await day(p, "June 10").click();
    await button(p, /^Time/).click();
    assert.equal(await p.getByRole("option", { name: "15:00" }).isDisabled(), true);
    await p.getByRole("option", { name: "18:00" }).click();
    assert.deepEqual(await logs(p), ["2026-6-10 15:10", "2026-6-12 15:10", "2026-6-10 15:10", "2026-6-10 18:00"]);
  },
  async "P10 picking another day keeps the time"(p) {
    await day(p, "June 21").click();
    await button(p, /Due/).click();
    await p.getByRole("dialog").getByRole("button", { name: /June 20/ }).click();
    assert.deepEqual(await logs(p), ["calendar 2026-6-21 14:30", "2026-6-20 14:30"]);
  },
  async "P11 the picked value is part of the field's name"(p) {
    for (const name of ["Due 10 June", "At 09:00", "Start time: 10:00", "End time: End"]) {
      assert.equal(await p.getByRole("button", { name, exact: true }).count(), 1, name);
    }
  },
  async "P12 focus returns to the field after picking, clearing and Escape"(p) {
    const due = button(p, /Due/);
    const onDue = () => due.evaluate((el) => el === document.activeElement);
    await due.click();
    await day(p, "June 20").click();
    assert.equal(await onDue(), true);
    await p.keyboard.press("Enter");
    await p.keyboard.press("Tab");
    assert.equal(await active(p), "Previous month");
    await p.keyboard.press("Escape");
    assert.equal(await onDue(), true);
    await button(p, "Clear date").click();
    assert.equal(await onDue(), true);
    const city = combo(p, "city");
    const onCity = () => city.evaluate((el) => el === document.activeElement);
    await city.click();
    await wait(p);
    await p.getByRole("option", { name: "Paris" }).click();
    assert.equal(await onCity(), true);
    await p.keyboard.press("Enter");
    await wait(p);
    await p.keyboard.press("Escape");
    assert.equal(await onCity(), true);
  },
  async "P12filters focus moves to a neighbour when a filter is removed"(p) {
    await button(p, "Remove Alpha filter").click();
    await wait(p);
    assert.match(await focused(p), /Beta/);
    await button(p, "Remove Beta filter").click();
    await wait(p);
    assert.equal(await focused(p), "Add filter");
  },
  async "P13 Tab stays inside the command palette"(p) {
    await wait(p);
    for (const key of ["Tab", "Tab", "Shift+Tab"]) {
      await p.keyboard.press(key);
      assert.equal(await active(p), "Type a command or search...");
    }
  },
  async "P14 panels open next to their field inside a transformed card"(p) {
    for (const name of ["date", "time", "both", "range"]) {
      const field = button(p, new RegExp(`^${name}:`));
      await field.click();
      const panel = name === "time" ? p.getByRole("listbox") : p.getByRole("dialog");
      await wait(p);
      const [a, b] = [await field.boundingBox(), await panel.boundingBox()];
      assert.ok(Math.abs(b.x - a.x) < 9 && b.y - (a.y + a.height) < 16 && b.y > a.y, `${name} ${JSON.stringify([a, b])}`);
      assert.equal(await panel.evaluate((el) => { const r = el.getBoundingClientRect(); return el.contains(document.elementFromPoint(r.x + r.width / 2, r.bottom - 12)); }), true, name);
      await p.keyboard.press("Escape");
      await panel.waitFor({ state: "detached" });
    }
    for (const name of ["select", "combo"]) {
      const field = combo(p, name);
      await field.click();
      await wait(p);
      const [a, b] = [await field.boundingBox(), await p.getByRole("listbox").boundingBox()];
      assert.ok(Math.abs(b.x - a.x) < 14 && b.y - (a.y + a.height) < 24 && b.y > a.y, `${name} ${JSON.stringify([a, b])}`);
      await p.keyboard.press("Escape");
      await p.getByRole("listbox").waitFor({ state: "detached" });
    }
    // Tab goes through the panel and on to what follows the field.
    await button(p, /^both:/).focus();
    await p.keyboard.press("Enter");
    await wait(p);
    await button(p, "Done").focus();
    await p.keyboard.press("Tab");
    assert.match(await active(p), /^range:/);
    await p.mouse.click(5, 5);
    await button(p, "Done").waitFor({ state: "detached" });
    await button(p, /^time:/).focus();
    await p.keyboard.press("Enter");
    await wait(p);
    await p.keyboard.press("Tab");
    assert.match(await active(p), /^both:/);
  },
  async "P14nested pickers inside a popover and inside each other stay open"(p) {
    await p.getByText("open it").click();
    await button(p, /When/).click();
    await button(p, /^Time/).click();
    await p.getByRole("option", { name: "18:00" }).click();
    assert.equal(await button(p, "Done").isVisible(), true);
    await button(p, "Done").click();
    await button(p, "Done").waitFor({ state: "detached" });
    await combo(p, "combo").click();
    await p.getByRole("option", { name: "Paris" }).click();
    assert.deepEqual(await logs(p), ["2026-6-10 18:00", "par"]);
    assert.equal(await combo(p, "combo").isVisible(), true);
  },
  async "P15 pickers submit with a native form, disabled ones don't"(p) {
    await p.click("#send");
    await wait(p, 100);
    assert.deepEqual(await logs(p), []);
    await combo(p, "combo").click();
    await p.getByRole("option", { name: "Paris" }).click();
    await p.click("#send");
    assert.deepEqual(await logs(p), ["city=par&tags=ny&tags=nd&combo=par&time=09:00&date=2026-06-05&at=2026-06-05T14:30&from=2026-06-05&to=2026-06-07"]);
  },
  async "P15reset a form reset brings back the default values"(p) {
    const pick = async (name, option) => {
      await p.locator(`[aria-label^="${name}"]`).first().click();
      await p.getByRole("option", { name: new RegExp(`^${option}`) }).click();
    };
    await pick("city", "New York");
    await pick("combo", "Paris");
    await pick("time", "11:00 AM");
    await pick("End time", "12:00");
    await p.getByRole("button", { name: /clear/i }).last().click();
    await p.click("#send");
    await p.click("#reset");
    await wait(p, 100);
    await p.click("#send");
    assert.deepEqual(await logs(p), [
      "city=ny&combo=par&time=11:00&start=09:00&stop=12:00&date=",
      "city=par&combo=&time=09:00&start=09:00&stop=10:00&date=2026-06-05",
    ]);
  },
  async "P15required an empty required picker blocks the form"(p) {
    assert.equal(await p.locator("input:invalid").count(), 5);
    await p.click("#send");
    await wait(p, 100);
    assert.deepEqual(await logs(p), []);
    assert.equal(await active(p), "select");
  },
  async "P16 Combobox stops loading when closed early"(p) {
    const box = combo(p, "combo");
    await box.click();
    assert.equal(await box.getAttribute("aria-busy"), "true");
    await p.keyboard.press("Escape");
    await wait(p);
    assert.equal(await box.getAttribute("aria-busy"), null);
  },
  async "P17 TimePicker steps run on across hours and start at the minimum"(p) {
    assert.deepEqual(await times(p, /step45/), ["09:00", "09:45", "10:30", "11:15"]);
    assert.deepEqual((await times(p, /step120/)).slice(0, 3), ["00:00", "02:00", "04:00"]);
    assert.deepEqual(await times(p, /from915/), ["09:15", "09:45", "10:15", "10:45"]);
  },
  async "P18 Select forgets the search text when it closes"(p) {
    const box = p.getByRole("combobox").first();
    await box.click();
    await wait(p);
    await p.keyboard.type("par");
    await p.keyboard.press("Enter");
    await p.getByRole("listbox").waitFor({ state: "detached" });
    await box.click();
    await p.getByRole("option", { name: "New York" }).waitFor();
    assert.equal(await p.getByRole("option").count(), 3);
  },
  async "P19 an option with an empty value can be selected"(p) {
    await combo(p, "select").click();
    await p.getByRole("option", { name: "All statuses" }).click();
    assert.equal((await combo(p, "select").innerText()).trim(), "All statuses");
    assert.equal(await combo(p, "combo").inputValue(), "All statuses");
  },
  async "P20 a value set back to undefined shows empty"(p) {
    await combo(p, "select").click();
    await p.getByRole("option", { name: "Paris" }).click();
    await combo(p, "combo").click();
    await p.getByRole("option", { name: "Paris" }).click();
    assert.equal(await combo(p, "combo").inputValue(), "Paris");
    await p.click("#reset");
    assert.equal((await combo(p, "select").innerText()).trim(), "Select...");
    assert.equal(await combo(p, "combo").inputValue(), "");
    assert.equal(await p.getByText("no range").count(), 1);
    assert.equal(await p.getByText("no date").count(), 1);
  },
  async "P21 Calendar follows its value to another month"(p) {
    await button(p, "Next month").click();
    await month(p, "February 2026").waitFor();
    await p.click("#june");
    await month(p, "June 2026").waitFor();
  },
  async "P22 a Select menu opened upwards sits right above its field"(p) {
    const box = combo(p, "select");
    await box.click();
    const gap = async () => {
      await wait(p);
      const menu = await p.getByRole("listbox").locator("..").boundingBox();
      return Math.round((await box.boundingBox()).y - menu.y - menu.height);
    };
    assert.equal(await gap(), 8);
    await p.keyboard.type("29");
    assert.equal(await gap(), 8);
    // No room on either side: it still fits the screen, and the options scroll.
    await p.keyboard.press("Escape");
    await p.setViewportSize({ width: 740, height: 200 });
    await box.click();
    await wait(p);
    const menu = await p.getByRole("listbox").locator("..").boundingBox();
    assert.ok(menu.y >= 0 && menu.y + menu.height <= 200, JSON.stringify(menu));
  },
  async "P23 text and outlines have enough contrast"(p) {
    const readable = async (locator, name) => { const [text, background] = await colors(locator); assert.ok(contrast(text, background) >= 4.5, `${name} ${contrast(text, background)}`); };
    await readable(day(p, "July 3"), "outside day");
    await readable(p.getByText("Wrong"), "error");
    const [, page] = await colors(p.locator("body"));
    assert.ok(contrast(await border(combo(p, "plain")), page) >= 3, "outline");
    assert.notDeepEqual(await border(combo(p, "select")), await border(combo(p, "plain")));
    await combo(p, "select").click();
    await wait(p);
    await readable(p.getByText("USA"), "highlighted description");
    await readable(p.getByRole("option").locator("svg"), "check");
    await p.keyboard.press("Escape");
    await button(p, /^time/).click();
    await wait(p);
    await readable(p.getByRole("option", { selected: true }), "selected time");
  },
  async "P24 Enter that ends a composed word picks nothing"(p) {
    await combo(p, "select").click();
    await composeEnter(p.getByPlaceholder("Search...").last());
    await p.keyboard.press("Escape");
    await combo(p, "combo").click();
    await composeEnter(combo(p, "combo"));
    await p.keyboard.press("Escape");
    await p.keyboard.press("Control+k");
    await p.getByRole("option", { name: "New file" }).waitFor();
    await composeEnter(p.getByPlaceholder("Type a command"));
    assert.deepEqual(await logs(p), []);
  },
  async "P25 CommandPalette groups have a name"(p) {
    assert.equal(await p.getByRole("group", { name: "Quick actions" }).count(), 1);
    const id = await p.getByPlaceholder("Type a command").getAttribute("aria-activedescendant");
    assert.doesNotMatch(id, / /);
  },
  async "P26 reopening CommandPalette highlights an enabled command"(p) {
    for (let i = 0; i < 2; i++) {
      await p.keyboard.press("Control+k");
      await p.getByRole("option", { name: "New file", selected: true }).waitFor();
      await p.waitForFunction(() => document.activeElement.tagName === "INPUT");
      await p.keyboard.press("Enter");
      await p.getByRole("listbox").waitFor({ state: "detached" });
    }
    assert.deepEqual(await logs(p), ["new", "new"]);
  },
  async "P27 Combobox does not offer to create a value twice"(p) {
    const box = combo(p, "combo");
    await box.click();
    await p.keyboard.type("foo");
    await p.keyboard.press("Enter");
    await p.keyboard.type("foo");
    await p.keyboard.press("Enter");
    assert.deepEqual(await logs(p), ['["foo"]', "create foo"]);
  },
  async "P28 the calendar opens above a field near the bottom and fits a short screen"(p) {
    const field = button(p, /^date/);
    await field.click();
    const [a, b] = [await field.boundingBox(), await p.getByRole("dialog").boundingBox()];
    assert.ok(b.y + b.height <= a.y, JSON.stringify([a, b]));
    await p.setViewportSize({ width: 740, height: 260 });
    await wait(p);
    const c = await p.getByRole("dialog").boundingBox();
    assert.ok(c.y >= 0 && c.y + c.height <= 260, JSON.stringify(c));
  },
  async "P29 DateTimePicker can be finished on a landscape phone"(p) {
    await p.setViewportSize({ width: 740, height: 360 });
    await button(p, /^both/).click();
    await wait(p);
    await button(p, "Done").click();
    await button(p, "Done").waitFor({ state: "detached" });
  },
  async "P30 PageUp and PageDown stay in the next month"(p) {
    await button(p, /^range/).click();
    await day(p, "March 31").focus();
    await p.keyboard.press("PageUp");
    await onDay(p, /February 28/);
    await p.keyboard.press("PageDown");
    await onDay(p, /March 28/);
  },
  async "P31 a start with a time can end on the same day"(p) {
    await button(p, /^range/).click();
    await day(p, "June 10").click();
    assert.deepEqual(await logs(p), ["2026-6-10 15:00 2026-6-10 00:00"]);
  },
  async "P32 presets outside the limits are disabled"(p) {
    await button(p, /^range/).click();
    assert.equal(await button(p, "Last week").isDisabled(), true);
    await button(p, "Next week").click();
    assert.deepEqual(await logs(p), ["2026-6-10 00:00 2026-6-17 00:00"]);
  },
  async "P33 excludeDisabled never selects across a disabled day"(p) {
    for (const name of [/^free/, /^strict/]) {
      await button(p, name).click();
      await day(p, "June 14").click();
      await p.keyboard.press("Escape");
      await p.getByRole("dialog").waitFor({ state: "detached" });
    }
    assert.deepEqual(await logs(p), ["free 2026-6-10 00:00 2026-6-14 00:00", "strict 2026-6-14 00:00 none"]);
  },
  async "P34 a time that is skipped today by daylight saving stays that time"(p) {
    const context = await p.context().browser().newContext({ timezoneId: "America/New_York" });
    const there = await context.newPage();
    await there.clock.setFixedTime(new Date("2026-03-08T12:00:00-04:00"));
    await there.goto(p.url());
    await button(there, /^time/).click();
    await there.getByRole("option", { name: "02:30" }).click();
    assert.deepEqual(await logs(there), ["02:30"]);
    await context.close();
  },
  async "P35 option.onClick gets a mouse event from the keyboard too"(p) {
    await p.getByRole("combobox").focus();
    await p.keyboard.press("Enter");
    await p.keyboard.press("Enter");
    assert.deepEqual(await logs(p), ["1 click"]);
  },
  async "P36 Select's listbox holds only options"(p) {
    await p.getByRole("combobox").click();
    const list = p.getByRole("listbox", { name: "Cities" });
    assert.equal(await list.getAttribute("aria-multiselectable"), "true");
    assert.deepEqual(await list.evaluate((el) => [...el.children].map((c) => c.getAttribute("role"))), ["option", "option", "option"]);
    assert.equal(await list.locator("input").count(), 0);
  },
  async "P37 an async Combobox shows the label of its default value"(p) {
    assert.equal(await combo(p, "combo").inputValue(), "Ada");
  },
  async "P38 Calendar starts at defaultMonth"(p) {
    await month(p, "January 2026").waitFor();
  },
  async "P39 an invalid date counts as empty"(p) {
    assert.equal(await p.getByText("no date").count(), 1);
    assert.equal(await p.locator('input[name="d"]').inputValue(), "");
  },
  async "P40 DatePicker shows its date in the calendar's locale"(p) {
    assert.equal(await p.getByText("10.6.2026").count(), 1);
  },
  async "P41 FilterBar says that a filter applies while typing"(p) {
    await button(p, /^Alpha/).first().click();
    assert.equal(await p.getByText("Press Enter to apply").count(), 0);
    await p.getByText("Applies as you type").waitFor();
  },
};
