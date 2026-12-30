import assert from "node:assert/strict";
import { colors, contrast, logs, wait } from "./helpers.mjs";

const field = (p, i = 0) => p.getByRole("spinbutton").nth(i);
const send = async (p) => { await p.click("text=send"); return JSON.parse((await logs(p)).at(-1)); };
const pick = (p, ...names) => p.locator("input[type=file]:not([hidden])").setInputFiles(names.map((name) => ({ name, mimeType: "text/plain", buffer: Buffer.from("x") })));
const isFocused = (locator) => locator.evaluate((el) => el === document.activeElement);
const css = (locator, name) => locator.evaluate((el, n) => getComputedStyle(el)[n], name);
/** Opacity as seen, with that of every element around it. */
const dimmed = (locator) => locator.evaluate((el) => { let all = 1; for (; el; el = el.parentElement) all *= getComputedStyle(el).opacity; return all; });
/** [r, g, b] of a computed colour. */
const rgb = (p, color) => p.evaluate((value) => { const c = document.createElement("canvas").getContext("2d"); c.fillStyle = value; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3); }, color);

export const tests = {
  async "F6 a decimal comma is a decimal point, and keeps the caret"(p) {
    await field(p).pressSequentially("1,5");
    assert.equal(await field(p).inputValue(), "1.5");
    assert.equal((await logs(p)).at(-1), "1.5");
    await field(p).fill("15");
    await field(p).press("ArrowLeft");
    await field(p).pressSequentially(",2");
    assert.equal(await field(p).inputValue(), "1.25");
    await field(p).fill("1,000");
    assert.equal(await field(p).inputValue(), "1.25", "a pasted 1,000 must not become 1");
  },
  async "F7 stepping leaves no floating-point noise"(p) {
    for (const [i, text] of ["0.3", "0.45", "2e-7"].entries()) {
      await p.getByLabel("Increase value").nth(i).click();
      await p.getByLabel("Increase value").nth(i).click();
      assert.equal(await field(p, i).inputValue(), text);
    }
  },
  async "F8 consumer onBlur and onKeyDown run next to the built-in ones"(p) {
    await field(p).press("ArrowUp");
    assert.equal(await field(p).inputValue(), "6");
    await field(p).fill("99");
    await field(p).blur();
    assert.equal(await field(p).inputValue(), "10");
    assert.deepEqual(await logs(p), ["ArrowUp", "blur"]);
  },
  async "F9 Enter submits a value inside the range"(p) {
    await field(p).fill("999");
    await field(p).press("Enter");
    assert.deepEqual(await logs(p), ['{"n":"10"}']);
  },
  async "F10 readOnly stops the buttons and arrow keys"(p) {
    await field(p).press("ArrowUp");
    await p.getByLabel("Increase value").click({ force: true });
    assert.equal(await field(p).inputValue(), "5");
    assert.deepEqual(await logs(p), []);
  },
  async "F12 a disabled FileUpload keeps its files"(p) {
    await pick(p, "a.txt");
    await p.click("#off");
    assert.equal(await p.getByLabel("Remove a.txt").isDisabled(), true);
  },
  async "F13 every control submits its value, and nothing under a generated name"(p) {
    await pick(p, "a.txt");
    assert.deepEqual(await send(p), { pin: "12", tags: "x", file: "a.txt", color: "#ff0000", stars: "3", radio: "b" });
    // The radios in no form still work as groups.
    const stars = p.getByRole("radiogroup", { name: "Unnamed", exact: true });
    await stars.getByLabel("2 of 5").focus();
    await p.keyboard.press("ArrowRight");
    assert.equal(await stars.getByLabel("3 of 5").isChecked(), true);
  },
  async "F13required a RadioGroup without a name is still required"(p) {
    await p.click("text=send");
    assert.deepEqual(await logs(p), []);
    await p.click("text=Bbb");
    assert.deepEqual(await send(p), {});
  },
  async "F14 a form reset restores every control"(p) {
    const start = await send(p);
    await p.locator("[name=input]").fill("new");
    await p.locator("[name=area]").fill("newer");
    await field(p).fill("5");
    await p.getByLabel("slider").press("ArrowRight");
    await p.getByLabel("Minimum value").press("ArrowRight");
    await p.getByLabel("Maximum value").press("ArrowLeft");
    await p.getByLabel("Character 1 of 4").pressSequentially("1234");
    await p.getByPlaceholder("Add a tag").pressSequentially("x,y,rest");
    await pick(p, "a.txt");
    await p.getByLabel("Color value").fill("#00ff00");
    await p.getByLabel("Color value").press("Enter");
    await p.locator("label:has([value='4'])").click();
    for (const text of ["Bbb", "Check", "Switch"]) await p.getByText(text, { exact: true }).click();
    const changed = await send(p);
    for (const key of Object.keys(start)) assert.notEqual(changed[key], start[key], key);
    await p.click("text=reset");
    await wait(p, 50);
    assert.deepEqual(await send(p), start);
    assert.equal(await p.getByText("1/9").count(), 1);
    assert.equal(await p.getByText("a.txt").count(), 0);
    assert.equal(await p.getByPlaceholder("Add a tag").inputValue(), "");
    assert.equal(await p.getByRole("checkbox", { name: "Check" }).isChecked(), false);
    assert.equal(await p.getByRole("switch").isChecked(), true);
  },
  async "F14controlled a reset leaves the parent's values, on screen and in the form"(p) {
    await p.getByText("Check").click();
    await field(p).fill("7");
    await p.click("text=reset");
    await wait(p, 50);
    assert.deepEqual(await send(p), { check: "on", n: "7" });
  },
  async "F15 an uncontrolled Input keeps a value set through its ref"(p) {
    await p.click("text=fill");
    assert.equal(await p.locator("input").inputValue(), "saved@x.com");
  },
  async "F16 read-only checkboxes and switches submit, take focus and don't change"(p) {
    for (const name of ["one", "Aaa", "mixed"]) {
      const box = p.getByRole("checkbox", { name });
      await box.focus();
      assert.equal(await isFocused(box), true);
      assert.equal(await box.getAttribute("aria-readonly"), "true");
      await p.keyboard.press("Space");
    }
    await p.getByRole("switch").press("Space");
    assert.equal(await p.getByRole("checkbox", { name: "mixed" }).evaluate((el) => el.indeterminate), true);
    assert.deepEqual(await send(p), { one: "on", many: "a", switch: "on" });
    assert.equal((await logs(p)).length, 1);
  },
  async "F17 a required group needs one checked box"(p) {
    const valid = () => p.locator("form").evaluate((el) => el.checkValidity());
    assert.equal(await valid(), false);
    await p.click("text=Bbb");
    assert.equal(await valid(), true);
  },
  async "F18 without state props the controls keep their own"(p) {
    for (const [text, i] of [["One", 0], ["Bbb", 0], ["Switch", 0], ["Bbb", 1], ["Fixed", 0]]) await p.getByText(text, { exact: true }).nth(i).click();
    const sent = await send(p);
    assert.deepEqual(sent, { one: "on", many: "b", switch: "on", radio: "b" });
    assert.equal(await p.getByLabel("Aaa").first().isChecked(), true);
    assert.equal(await p.getByLabel("Fixed").isChecked(), true);
    await p.click("text=Picked");
    assert.equal(await p.getByLabel("Picked").isChecked(), true);
    await p.click("text=clear");
    assert.equal(await p.getByLabel("Picked").isChecked(), false);
  },
  async "F19 clicking the current star clears the rating"(p) {
    const star = (n) => p.locator(`label:has([value='${n}'])`);
    await star(3).click();
    assert.equal(await p.locator("label .text-warning").count(), 0);
    await star(4).click();
    await p.getByLabel("4 of 5").press("Space");
    await p.getByLabel("2 of 5").focus();
    await p.keyboard.press("Space");
    await p.keyboard.press("ArrowRight");
    assert.deepEqual(await logs(p), ["0", "4", "0", "2", "3"]);
    assert.equal(await p.getByLabel("3 of 5").isChecked(), true);
  },
  async "F20 submitOnEnter works next to a consumer onKeyDown"(p) {
    await p.locator("textarea").press("Enter");
    assert.deepEqual(await logs(p), ["key", "submit"]);
  },
  async "F21 the Enter that confirms IME text does nothing"(p) {
    await p.locator("input").fill("tag");
    for (const box of ["textarea", "input"]) await p.locator(box).dispatchEvent("keydown", { key: "Enter", isComposing: true, bubbles: true });
    assert.deepEqual(await logs(p), []);
    await p.locator("input").press("Enter");
    assert.deepEqual(await logs(p), ['["tag"]']);
  },
  async "F22 the counter follows an uncontrolled Textarea"(p) {
    assert.equal(await p.getByText("5/50").count(), 1);
    await p.locator("textarea").fill("hello you");
    assert.equal(await p.getByText("9/50").count(), 1);
  },
  async "F23 a copy Button shows its children"(p) {
    assert.equal(await p.getByRole("button", { name: "Copy code" }).innerText(), "Copy code");
  },
  async "F24 the copy fallback reports only real copies and keeps focus"(p) {
    await p.evaluate(() => { Object.defineProperty(window, "isSecureContext", { value: false }); document.execCommand = () => window.works; });
    const button = p.getByRole("button");
    await button.press("Enter");
    assert.deepEqual(await logs(p), []);
    assert.equal(await isFocused(button), true);
    await p.evaluate(() => { window.works = true; });
    await button.press("Enter");
    assert.deepEqual(await logs(p), ["copied"]);
  },
  async "F25 the text starts after a long prefix"(p) {
    await wait(p, 100);
    const [long, short, own] = await p.locator("input").evaluateAll((all) => all.map((el) => parseFloat(getComputedStyle(el).paddingLeft)));
    const end = await p.locator("span").first().evaluate((el) => el.getBoundingClientRect().right - el.closest(".relative").getBoundingClientRect().left);
    assert.ok(long > end && long < end + 14, `${long} ${end}`);
    assert.equal(short, 36);
    assert.equal(own, 48);
  },
  async "F26 every Textarea label belongs to its own field"(p) {
    for (const [i, label] of ["First", "Second", "Third", "Fourth"].entries()) {
      await p.getByText(label).click();
      assert.equal(await isFocused(p.locator("textarea").nth(i)), true, label);
    }
  },
  async "F27 the label of a SettingRow names and toggles its switch, but presses no button"(p) {
    for (const [role, name] of [["switch", "Email alerts"], ["checkbox", "Text alerts"], ["switch", "With id"]]) {
      await p.getByText(name).click();
      assert.equal(await p.getByRole(role, { name }).isChecked(), true, name);
    }
    await p.getByText("Danger").click();
    assert.deepEqual(await logs(p), []);
    assert.equal(await p.getByRole("group", { name: "Danger" }).getByRole("button", { name: "Delete" }).count(), 1);
    assert.equal(await p.getByRole("switch", { name: "By id" }).count(), 1);
  },
  async "F28 a disabled SettingRow can't be used with the keyboard"(p) {
    const control = p.getByRole("switch");
    assert.equal(await control.isDisabled(), true);
    await p.keyboard.press("Tab");
    await p.keyboard.press("Space");
    assert.deepEqual(await logs(p), []);
  },
  async "F29 a disabled FormSection disables its actions, which are not in its name"(p) {
    assert.equal(await p.getByRole("group", { name: "Profile", exact: true }).count(), 1);
    assert.equal(await p.getByRole("button").isDisabled(), true);
  },
  async "F30 errors are set on the inputs themselves"(p) {
    const area = p.getByLabel("Area");
    assert.equal(await area.getAttribute("aria-invalid"), "true");
    assert.equal(await p.locator(`[id="${await area.getAttribute("aria-describedby")}"]`).innerText(), "Too short");
    for (const input of await p.locator("input").all()) assert.equal(await input.getAttribute("aria-invalid"), "true");
    assert.equal(await p.locator("div[aria-invalid]").count(), 0);
  },
  async "F31 focus survives the tag limit, removing a tag and loading"(p) {
    const input = p.getByPlaceholder("Add a tag").or(p.locator("input")).first();
    await input.pressSequentially("c,");
    assert.equal(await isFocused(input), true);
    await input.press("Backspace");
    assert.equal(await p.getByLabel("Remove c").count(), 0);
    await p.getByLabel("Remove a").press("Enter");
    assert.equal(await isFocused(p.getByLabel("Remove b")), true);
    await p.keyboard.press("Enter");
    assert.equal(await isFocused(input), true);
    const save = p.locator("button[type=submit]").first();
    await save.press("Enter");
    assert.equal(await isFocused(save), true);
    assert.equal(await save.getAttribute("aria-disabled"), "true");
    const before = await logs(p);
    await save.press("Enter");
    await save.click({ force: true });
    await input.press("Enter");
    assert.deepEqual(await logs(p), before);
  },
  async "F31files focus moves on after removing a file"(p) {
    await pick(p, "a.txt", "b.txt", "c.txt");
    await p.getByLabel("Remove a.txt").press("Enter");
    assert.equal(await isFocused(p.getByLabel("Remove b.txt")), true);
    await p.getByLabel("Remove c.txt").press("Enter");
    assert.equal(await isFocused(p.getByLabel("Remove b.txt")), true);
    await p.keyboard.press("Enter");
    assert.equal(await isFocused(p.locator("input[type=file]")), true);
  },
  async "F32 the visible label of a CopyButton is its name"(p) {
    assert.equal(await p.getByRole("button", { name: "Copy link" }).count(), 1);
    assert.equal(await p.getByRole("button", { name: "Copy to clipboard" }).count(), 1);
  },
  async "F33 coloured text reaches 4.5:1"(p) {
    const low = [];
    for (const el of await p.locator("button, span, p").all()) {
      if (!(await el.evaluate((node) => [...node.childNodes].some((n) => n.nodeType === 3 && n.data.trim())))) continue;
      const ratio = contrast(...(await colors(el)));
      if (ratio < 4.5) low.push(`${await el.innerText()} ${ratio.toFixed(2)} ${await el.getAttribute("class")}`);
    }
    assert.deepEqual(low, []);
  },
  async "F34 control outlines reach 3:1, and state colours still win"(p) {
    for (const mode of ["light", "dark"]) {
      const area = p.locator(`[data-mode=${mode}]`);
      const page = await rgb(p, await css(area, "backgroundColor"));
      const edges = await area.locator(".edge").all();
      assert.equal(edges.length, 7);
      for (const el of edges) assert.ok(contrast(await rgb(p, await css(el, "borderTopColor")), page) >= 3, `${mode} ${await el.getAttribute("class")}`);
      assert.ok(contrast(await rgb(p, await css(area.locator(".track"), "backgroundColor")), page) >= 3);
    }
    const all = async (selector, expected) => { for (const el of await p.locator(selector).all()) assert.deepEqual(await rgb(p, await css(el, "borderTopColor")), expected, selector); };
    await all(".bad", [220, 38, 38]);
    await all(".good", [21, 128, 61]);
    await all(".on", [242, 92, 10]);
    await p.locator(".focus").focus();
    await wait(p);
    await all(".focus", [242, 92, 10]);
  },
  async "F35 stepping up from empty starts at min"(p) {
    for (const [i, text] of ["1", "5", "1"].entries()) {
      await p.getByLabel("Increase value").nth(i).click();
      assert.equal(await field(p, i).inputValue(), text);
    }
  },
  async "F36 text that is no number is cleared"(p) {
    await field(p).pressSequentially(".");
    await field(p).blur();
    assert.equal(await field(p).inputValue(), "");
    assert.equal(await field(p).getAttribute("aria-valuenow"), null);
  },
  async "F37 a Slider keeps its track next to a style"(p) {
    assert.match(await css(p.getByRole("slider"), "backgroundImage"), /gradient/);
    assert.equal((await p.getByRole("slider").boundingBox()).width, 300);
  },
  async "F38 a Slider announces the formatted value"(p) {
    assert.equal(await p.getByRole("slider").getAttribute("aria-valuetext"), "50%");
  },
  async "F39 onChangeEnd needs a change"(p) {
    const lower = p.getByLabel("Minimum value");
    await lower.focus();
    await p.keyboard.press("Tab");
    await p.keyboard.press("Shift+Tab");
    assert.deepEqual(await logs(p), []);
    await lower.press("ArrowRight");
    await p.keyboard.press("Tab");
    assert.deepEqual(await logs(p), ["[1,100]"]);
    const box = await p.getByLabel("Maximum value").boundingBox();
    await p.mouse.move(box.x + box.width - 8, box.y + 8);
    await p.mouse.down();
    await p.mouse.move(box.x + box.width / 2, box.y + 8, { steps: 4 });
    await p.mouse.up();
    assert.equal((await logs(p)).length, 2);
  },
  async "F40 rows sets the height of an auto-resizing Textarea"(p) {
    const [tall, normal, one] = await p.locator("textarea").evaluateAll((all) => all.map((el) => el.offsetHeight));
    assert.ok(tall >= 264, `${tall}`);
    assert.ok(normal < 100 && one < 50, `${normal} ${one}`);
  },
  async "F41 classes from the consumer win"(p) {
    for (const text of ["Aaa", "desc", "err", "text", "area", "helper"]) assert.equal(await css(p.getByText(text, { exact: true }), "fontSize"), "18px", text);
    assert.equal(await css(p.getByText("Aaa"), "fontWeight"), "700");
    assert.equal(await css(p.locator("label:has([type=radio]) > div").last(), "width"), "40px");
    assert.equal(await css(p.locator("label:has([role=switch])"), "justifyContent"), "center");
  },
  async "F42 retyping the old colour clears the error"(p) {
    const input = p.getByLabel("Color", { exact: true }).and(p.locator("input"));
    for (const [text, alerts] of [["zzz", 1], ["#112233", 0]]) {
      await input.fill(text);
      await input.blur();
      assert.equal(await p.getByRole("alert").count(), alerts);
    }
    // F43: the last digit of a channel can be deleted
    const red = p.getByLabel("Red channel");
    await red.press("End");
    await red.press("Backspace");
    await red.press("Backspace");
    assert.equal(await red.inputValue(), "");
    await red.pressSequentially("20");
    assert.equal(await input.inputValue(), "#142233");
    await red.fill("");
    await red.blur();
    assert.equal(await red.inputValue(), "20");
  },
  async "F44 ariaLabel overrides the label of a ColorPicker"(p) {
    assert.equal(await p.getByRole("textbox", { name: "Brand color" }).count(), 1);
  },
  async "F45 every file over the limit is reported, and the message goes with a removal"(p) {
    await pick(p, "a.txt", "b.txt", "c.txt");
    assert.deepEqual(await logs(p), ["Maximum of 1 files b.txt", "Maximum of 1 files c.txt", 'files ["a.txt"]']);
    await p.getByLabel("Remove a.txt").click();
    assert.equal(await p.getByRole("alert").count(), 0);
  },
  async "F45same a different file with the same name and size is added"(p) {
    const drop = async (lastModified) => {
      const dataTransfer = await p.evaluateHandle((m) => { const d = new DataTransfer(); d.items.add(new File(["x"], "a.txt", { lastModified: m })); return d; }, lastModified);
      await p.locator("label").dispatchEvent("drop", { dataTransfer });
    };
    for (const modified of [1000, 1000, 2000]) await drop(modified);
    assert.equal((await logs(p)).at(-1), 'files ["a.txt","a.txt"]');
  },
  async "F46 removing a Chip is not a click on it"(p) {
    await p.getByLabel("Remove chip").click();
    assert.deepEqual(await logs(p), ["remove"]);
  },
  async "F47 pasted commas make several tags, and nothing that can't be added is lost"(p) {
    const input = p.locator("input");
    await input.fill("a, bad, b, a");
    await input.press("Enter");
    assert.deepEqual(await logs(p), ['["a","b"]']);
    assert.equal(await input.inputValue(), "bad");
    await input.fill("c, d");
    await input.press("Enter");
    assert.equal(await input.inputValue(), "d");
    await input.press("Backspace");
    assert.equal(await input.inputValue(), "");
  },
  async "F48 an error without text renders no empty alert"(p) {
    assert.deepEqual(await p.getByRole("alert").allInnerTexts(), ["Helper"]);
    assert.equal(await p.locator("input").first().getAttribute("aria-describedby"), null);
  },
  async "F49 the description shows without a label and is linked"(p) {
    const described = (i) => p.locator("input").nth(i).evaluate((el) => el.getAttribute("aria-describedby")?.split(" ").map((id) => document.getElementById(id).innerText).join("|"));
    assert.equal(await described(0), "Hint|Help");
    assert.equal(await described(1), "Second");
  },
  async "F50 renderItem gets the focused item"(p) {
    const texts = () => p.getByRole("button").allInnerTexts();
    await p.getByRole("button").nth(1).focus();
    assert.deepEqual(await texts(), ["a false", "b true", "single false false"]);
    await p.getByRole("button").nth(2).focus();
    assert.deepEqual(await texts(), ["a false", "b false", "single true false"]);
  },
  async "F51 a loading icon Button blocks clicks"(p) {
    await p.getByLabel("save").click({ force: true });
    assert.deepEqual(await logs(p), []);
    assert.equal(await p.getByLabel("save").getAttribute("aria-busy"), "true");
  },
  async "F52 disabled controls are dimmed once"(p) {
    for (const el of await p.locator("button, input:not([type=color]):not([type=hidden])").all()) assert.equal(await dimmed(el), 0.5, await el.evaluate((node) => node.outerHTML.slice(0, 200)));
  },
};
