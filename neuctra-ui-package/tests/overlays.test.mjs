import assert from "node:assert/strict";
import { colors, contrast, focused, logs, wait } from "./helpers.mjs";

const box = (locator) => locator.evaluate((el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, right: r.right, bottom: r.bottom, w: r.width, h: r.height }; });
const active = (p) => p.evaluate(() => document.activeElement.getAttribute("role") || document.activeElement.id || document.activeElement.getAttribute("aria-label") || document.activeElement.innerText?.trim() || document.activeElement.tagName);
const inside = (p, selector) => p.evaluate((s) => Boolean(document.activeElement.closest(s)), selector);
const gone = (p) => p.locator("[aria-modal]").first().waitFor({ state: "detached" });
const near = (a, b, by = 1.5) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);
const open = async (p) => { await p.locator("#opener").focus(); await p.keyboard.press("Enter"); await p.waitForFunction(() => document.activeElement.closest("[aria-modal]")); await wait(p); };
/** Tab never leaves the dialog, whichever way it goes. */
const staysIn = (openIt = open, start = async () => {}) => async (p) => {
  await openIt(p);
  await start(p);
  for (const key of ["Tab", "Tab", "Tab", "Tab", "Shift+Tab", "Shift+Tab", "Shift+Tab", "Shift+Tab"]) {
    await p.keyboard.press(key);
    assert.ok(await inside(p, "[aria-modal]"), `${key} left the dialog for ${await active(p)}`);
  }
};
/** Focus is back on the opener after `close`. */
const returns = (close) => async (p) => {
  await open(p);
  assert.ok(await inside(p, "[aria-modal]"));
  await close(p);
  await gone(p);
  assert.equal(await active(p), "opener");
};
const onScreen = async (p, locator) => {
  const b = await box(locator);
  const { width, height } = p.viewportSize();
  assert.ok(b.x >= 0 && b.y >= 0 && b.right <= width && b.bottom <= height, JSON.stringify(b));
  return b;
};
const touch = (p, type, x, y, target = "#area") => p.locator(target).evaluate((el, [t, clientX, clientY]) => el.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, composed: true, pointerType: "touch", isPrimary: true, pointerId: 5, clientX, clientY })), [type, x, y]);
const phone = { width: 390, height: 800 };

export const tests = {
  "O6radio Tab stays in a modal that ends with a radio group": staysIn(),
  "O6roving Tab stays in a modal that ends with a roving group": staysIn(),
  "O6text Tab stays in after clicking plain text": staysIn(open, (p) => p.click("#text")),
  async "O7 Shift+Tab alternates in an AlertDialog inside a Modal"(p) {
    await open(p);
    const seen = [await focused(p)];
    for (let i = 0; i < 3; i++) { await p.keyboard.press("Shift+Tab"); seen.push(await focused(p)); }
    assert.deepEqual(seen, ["No", "Yes", "No", "Yes"]);
  },
  async "O8empty Modal takes focus when nothing inside can"(p) {
    await open(p);
    assert.equal(await active(p), "dialog");
    const [content, screen] = [await box(p.getByText("nothing to focus").locator("..").locator("..")), p.viewportSize()];
    near(content.w, 448);
    near(content.x + content.w / 2, screen.width / 2);
    near(content.y + content.h / 2, screen.height / 2);
  },
  async "O8hidden Modal skips hidden fields"(p) { await open(p); assert.equal(await focused(p), "real"); },
  async "O9 autoFocus wins, and closing returns to the opener"(p) {
    await open(p);
    assert.equal(await active(p), "auto");
    await p.keyboard.press("Escape");
    await wait(p);
    assert.equal(await active(p), "opener");
  },
  async "O9alert autoFocus wins in AlertDialog"(p) { await open(p); assert.equal(await active(p), "auto"); },
  "O10overlay focus returns after an overlay click": returns((p) => p.mouse.click(10, 10)),
  "O10unmount focus returns when the Modal is unmounted": returns((p) => p.click("#close")),
  "O10action focus returns after ModalButton action": returns((p) => p.getByRole("button", { name: "Save" }).click()),
  "O10alert focus returns after an async onConfirm": returns((p) => p.getByRole("button", { name: "Yes" }).click()),
  async "O11modal overlay click closes a Modal in a clickable card"(p) {
    await p.getByText("Card").click();
    await wait(p);
    await p.mouse.click(300, 400);
    await gone(p);
    await wait(p);
    assert.equal(await p.locator("[aria-modal]").count(), 0);
  },
  async "O11alert Cancel closes an AlertDialog in a clickable card"(p) {
    await p.getByText("Card").click();
    await p.getByRole("button", { name: "Cancel" }).click();
    await gone(p);
    await wait(p);
    assert.equal(await p.locator("[aria-modal]").count(), 0);
  },
  async "O11menu a context menu item doesn't click the row"(p) {
    await p.getByText("area").click({ button: "right" });
    await p.getByRole("menuitem").click();
    assert.deepEqual(await logs(p), ["delete"]);
  },
  async "O12 headers name their dialog"(p) {
    for (const name of ["Edit", "Cart", "Menu"]) assert.equal(await p.getByRole("dialog", { name }).count(), 1, name);
  },
  async "O13 dialogs cover the page from inside a transformed card"(p) {
    const go = async (i) => { await p.locator("#opener").nth(i).click(); await wait(p, 900); };
    const { width, height } = p.viewportSize();
    await go(0);
    const overlay = await box(p.locator(".modal"));
    assert.deepEqual([overlay.x, overlay.y, overlay.w, overlay.h], [0, 0, width, height]);
    near((await box(p.locator(".content"))).w, 448);
    await p.keyboard.press("Escape");
    await wait(p, 500);
    await go(1);
    const drawer = await box(p.locator(".drawer"));
    assert.deepEqual([drawer.x, drawer.w, drawer.h], [width - 320, 320, height]);
    await p.keyboard.press("Escape");
    await wait(p, 500);
    await go(2);
    const [spot, target] = [await box(p.locator(".spot")), await box(p.locator("#one"))];
    near(spot.x, target.x - 4);
    near(spot.y, target.y - 4);
  },
  async "O13layers whatever opens last is on top"(p) {
    await p.getByText("pop").click();
    await p.click("#ask");
    await wait(p);
    await p.getByText("inner").click();
    await p.locator("#innerpanel").click();
    await p.keyboard.press("Escape");
    await p.getByText("menu").click();
    await p.getByRole("menuitem", { name: "Alpha" }).click();
    assert.deepEqual(await logs(p), ["alpha"]);
    await p.locator("[aria-modal] #opener").click();
    await wait(p);
    await p.locator("#deep").click();
    const d = await box(p.getByRole("dialog", { name: "D" }));
    assert.equal(d.h, p.viewportSize().height);
  },
  async "O14 the page doesn't scroll behind a modal when html has its own overflow"(p) {
    await p.addStyleTag({ content: "html{overflow-x:hidden}" });
    await open(p);
    await p.mouse.move(10, 300);
    await p.mouse.wheel(0, 300);
    await wait(p);
    assert.equal(await p.evaluate(() => scrollY), 0);
    await p.keyboard.press("Escape");
    await wait(p);
    await p.mouse.wheel(0, 300);
    await wait(p);
    assert.ok(await p.evaluate(() => scrollY) > 0);
    assert.equal(await p.evaluate(() => document.body.style.cssText + document.documentElement.style.cssText), "");
  },
  async "O15 Popover and Tooltip follow their trigger"(p) {
    const gap = async (panel, trigger) => Math.round((await box(panel)).y - (await box(trigger)).y);
    const moves = async (panel, trigger) => {
      await panel.waitFor();
      const before = await gap(panel, trigger);
      await p.evaluate(() => scrollBy(0, 100));
      await wait(p);
      near(await gap(panel, trigger), before);
    };
    await p.getByText("pop").click();
    await moves(p.getByRole("dialog"), p.getByText("pop"));
    await p.keyboard.press("Escape");
    await p.locator("#tipped").focus();
    await moves(p.getByRole("tooltip"), p.locator("#tipped"));
  },
  async "O16 panels sit at their trigger inside a transformed card"(p) {
    const below = async (panel, trigger) => {
      await panel.waitFor();
      await wait(p, 100);
      const [a, b] = [await box(panel), await box(trigger)];
      near(a.y, b.bottom + 8);
      near(a.x + a.w / 2, b.x + b.w / 2);
    };
    await p.getByText("pop").click();
    await below(p.getByRole("dialog"), p.getByText("pop"));
    await p.keyboard.press("Escape");
    await p.locator("#tipped").focus();
    await below(p.getByRole("tooltip"), p.locator("#tipped"));
    await p.getByText("hov").hover();
    await below(p.getByRole("dialog"), p.getByText("hov"));
  },
  async "O17flip Popover opens upwards at the bottom"(p) {
    await p.getByText("pop").click();
    const panel = await onScreen(p, p.getByRole("dialog"));
    near(panel.bottom, (await box(p.getByText("pop"))).y - 8);
  },
  async "O17tall a tall panel stays on screen and scrolls"(p) {
    await p.setViewportSize({ width: 800, height: 360 });
    await p.getByRole("button", { name: /Notifications/ }).click();
    await wait(p);
    await onScreen(p, p.getByRole("dialog"));
    await onScreen(p, p.getByRole("button", { name: "Mark all read" }));
    await p.getByText("Note 29").scrollIntoViewIfNeeded();
    await onScreen(p, p.getByText("Note 29"));
  },
  async "O17wide long text wraps and stays aligned"(p) {
    await p.getByText("pop").click();
    const panel = await onScreen(p, p.getByRole("dialog"));
    near(panel.right, (await box(p.getByText("pop"))).right);
  },
  async "O17limit a max-height of your own is respected"(p) {
    await p.getByText("pop").click();
    const panel = await box(p.getByRole("dialog"));
    near(panel.h, 160);
    near(panel.bottom, (await box(p.getByText("pop"))).y - 8);
  },
  async "O18 Popover takes focus, joins the Tab order and gives focus back"(p) {
    const trigger = p.getByRole("button", { name: "pop" });
    await trigger.focus();
    await p.keyboard.press("Enter");
    await wait(p, 100);
    assert.equal(await p.getByRole("dialog", { name: "Settings" }).evaluate((el) => el === document.activeElement), true);
    const seen = [];
    for (const key of ["Tab", "Tab", "Tab", "Shift+Tab", "Tab", "Shift+Tab"]) { await p.keyboard.press(key); seen.push(await focused(p)); }
    assert.deepEqual(seen, ["one", "two", "after", "pop", "one", "pop"]);
    await p.keyboard.press("Tab");
    await p.keyboard.press("Escape");
    await wait(p, 100);
    assert.equal(await focused(p), "pop");
  },
  async "O18named every popover dialog has a name, HoverCard is reachable by Tab"(p) {
    await p.getByText("pop").click();
    await p.getByRole("dialog", { name: "pop" }).waitFor();
    await p.keyboard.press("Escape");
    await p.getByRole("button", { name: "hov" }).focus();
    await p.getByRole("dialog", { name: "hov" }).waitFor();
    assert.equal(await focused(p), "hov");
    await p.keyboard.press("Tab");
    assert.equal(await focused(p), "in card");
    await p.keyboard.press("Escape");
    await wait(p, 100);
    assert.equal(await focused(p), "hov");
    assert.equal(await p.getByRole("dialog").count(), 0);
    await p.getByRole("button", { name: /Notifications/ }).click();
    await p.getByRole("dialog", { name: "Notifications" }).waitFor();
    await wait(p);
    assert.match(await focused(p), /^Hi/);
  },
  async "O18typing Popover leaves the focus in a field, and alone on page load"(p) {
    assert.equal(await inside(p, '[role="dialog"]'), false);
    await p.locator("#q").focus();
    await p.keyboard.type("abc");
    assert.equal(await p.inputValue("#q"), "abc");
  },
  async "O19 a Button trigger is the only button, with the ARIA state"(p) {
    await p.getByRole("button", { name: "Pop" }).waitFor();
    await wait(p, 100);
    assert.equal(await p.locator('[role="button"] button').count(), 0);
    assert.equal(await p.getByRole("button").count(), 6);
    for (const [name, popup] of [["Pop", "dialog"], ["Menu", "menu"], ["Hov", "dialog"], ["Plain", "menu"]]) {
      const b = p.getByRole("button", { name, exact: true });
      assert.deepEqual([await b.getAttribute("aria-haspopup"), await b.getAttribute("aria-expanded")], [popup, "false"], name);
    }
    for (const [name, popup] of [["Pop", "dialog"], ["Menu", "menu"], ["Plain", "menu"]]) {
      const b = p.getByRole("button", { name, exact: true });
      for (const key of ["Enter", "Space"]) {
        await b.focus();
        await p.keyboard.press(key);
        await p.locator(`[role="${popup}"]`).waitFor();
        assert.equal(await b.getAttribute("aria-expanded"), "true");
        await p.keyboard.press("Escape");
        await p.locator(`[role="${popup}"]`).waitFor({ state: "detached" });
        assert.equal(await focused(p), name);
      }
    }
    for (const name of ["Off", "Off2"]) {
      const b = await box(p.getByRole("button", { name, exact: true }));
      await p.mouse.click(b.x + 5, b.y + 5);
      await p.getByRole("button", { name, exact: true }).locator("..").evaluate((el) => el.click());
    }
    assert.equal(await p.locator('[role="menu"],[role="dialog"]').count(), 0);
  },
  async "O20 Tooltip doesn't appear after the pointer left"(p) {
    await p.getByRole("button").hover();
    await p.waitForTimeout(100);
    await p.getByRole("button").click();
    await p.mouse.move(600, 600);
    await wait(p, 600);
    assert.equal(await p.getByRole("tooltip").count(), 0);
  },
  async "O21 the tooltip describes the control itself"(p) {
    const b = p.getByRole("button");
    await b.focus();
    await p.getByRole("tooltip").waitFor();
    assert.equal(await b.getAttribute("aria-describedby"), `x ${await p.getByRole("tooltip").getAttribute("id")}`);
    await p.keyboard.press("Escape");
    await wait(p, 100);
    assert.equal(await b.getAttribute("aria-describedby"), "x");
  },
  async "O22 a long Dropdown scrolls"(p) {
    await p.getByText("menu").click();
    await wait(p);
    await onScreen(p, p.getByRole("menu").locator(".."));
    await p.keyboard.press("End");
    await onScreen(p, p.getByRole("menuitem").last());
    await p.keyboard.press("Enter");
    assert.deepEqual(await logs(p), ["item 29"]);
  },
  async "O22late items that arrive later keep the menu on screen"(p) {
    await p.getByText("menu").click();
    await p.getByText("Item 11").waitFor();
    await wait(p);
    await onScreen(p, p.getByRole("menu").locator(".."));
  },
  async "O23 HoverCard stays open while its field has focus"(p) {
    await p.getByText("hov").hover();
    await p.click("#field");
    await p.keyboard.type("ab");
    await p.mouse.move(5, 5);
    await wait(p);
    await p.keyboard.type("c");
    assert.equal(await p.inputValue("#field"), "abc");
    await p.getByText("text").click();
    await wait(p);
    assert.equal(await p.locator("#field").count(), 1);
    await p.mouse.move(5, 5);
    await wait(p);
    assert.equal(await p.locator("#field").count(), 0);
  },
  async "O24 a long press opens the context menu, and nothing else"(p) {
    const at = [100, 100];
    await touch(p, "pointerdown", ...at);
    await touch(p, "pointermove", 104, 103);
    await wait(p, 600);
    assert.deepEqual(await logs(p), ["open true"]);
    await touch(p, "pointerup", ...at);
    // What the browser does with the lifted finger: a click on the row now under it.
    assert.equal(await p.evaluate(() => document.querySelector("#area").dispatchEvent(new Event("touchend", { bubbles: true, cancelable: true }))), false);
    await p.getByRole("menuitem").evaluate((el) => el.click());
    await p.locator("#area").evaluate((el) => el.click());
    assert.deepEqual(await logs(p), ["open true"]);
    assert.equal(await p.evaluate(() => getSelection().toString()), "");
    await touch(p, "pointerdown", ...at, '[role="menuitem"]');
    await touch(p, "pointerup", ...at, '[role="menuitem"]');
    await p.getByRole("menuitem").evaluate((el) => el.click());
    assert.deepEqual(await logs(p), ["open true", "copy", "open false"]);
    // A tap, a scroll and a text field are not a long press.
    await touch(p, "pointerdown", ...at);
    await touch(p, "pointerup", ...at);
    await p.locator("#area").evaluate((el) => el.click());
    await touch(p, "pointerdown", ...at);
    await touch(p, "pointermove", 100, 140);
    await wait(p, 600);
    await touch(p, "pointerup", 100, 140);
    await touch(p, "pointerdown", ...at, "#field");
    await wait(p, 600);
    assert.deepEqual((await logs(p)).slice(3), ["area clicked"]);
  },
  async "O25 loading toasts stay until they are done"(p) {
    await p.click("#loading");
    await p.click("#promise");
    await wait(p, 1300);
    assert.equal(await p.getByText("Saving").count(), 1);
    await p.getByText("Saved").waitFor();
    await p.getByText("Saved").waitFor({ state: "detached" });
    await wait(p, 3000);
    assert.equal(await p.getByText("Loading", { exact: true }).count(), 1);
  },
  async "O26 toast.promise reports a failure once"(p) {
    await p.click("#fail");
    await p.getByText("Failed").waitFor();
    await p.click("#own");
    await wait(p, 100);
    assert.deepEqual(await logs(p), ["caught mine"]);
  },
  async "O27 a toast waits while hovered or focused"(p) {
    const toast = p.getByText("Hello");
    await p.click("#show");
    await wait(p, 500);
    await toast.hover();
    await wait(p, 1700);
    assert.equal(await toast.count(), 1);
    await p.click("#show");
    await p.mouse.move(5, 300);
    await wait(p, 1700);
    assert.equal(await toast.count(), 0);
    await p.click("#show");
    await p.getByRole("button", { name: "Dismiss notification" }).focus();
    await wait(p, 1700);
    assert.equal(await toast.count(), 1);
    await p.locator("#show").focus();
    await wait(p, 1700);
    assert.equal(await toast.count(), 0);
  },
  async "O28center centred toasts use the phone's width"(p) {
    await p.setViewportSize(phone);
    const toast = p.locator('[role="region"] > *');
    await p.click("#show");
    await wait(p, 700);
    let b = await box(toast);
    assert.deepEqual([b.x, b.w], [16, 358]);
    await p.setViewportSize({ width: 700, height: 800 });
    b = await box(toast);
    near(b.x + b.w / 2, 350);
    near(b.w, 384);
  },
  async "O28right corner toasts keep their margin"(p) {
    await p.setViewportSize(phone);
    await p.click("#show");
    await wait(p, 700);
    const b = await box(p.locator('[role="region"] > *'));
    assert.deepEqual([b.x, b.w], [16, 358]);
    await p.setViewportSize({ width: 1100, height: 800 });
    near((await box(p.locator('[role="region"] > *'))).right, 1076);
  },
  async "O29 LoadingOverlay lets clicks through when it shouldn't block"(p) {
    const b = await box(p.locator("#under"));
    await p.mouse.click(b.x + 150, b.y + 100);
    assert.deepEqual(await logs(p), ["click"]);
  },
  async "O30 a full-screen LoadingOverlay blocks the whole page, then gives focus back"(p) {
    await p.locator("#go").focus();
    await p.keyboard.press("Enter");
    await wait(p, 100);
    await p.keyboard.press("Tab");
    await p.keyboard.press("Enter");
    await p.locator("#other").focus();
    assert.notEqual(await active(p), "other");
    assert.deepEqual(await logs(p), []);
    await wait(p, 1200);
    assert.equal(await active(p), "go");
    assert.equal(await p.locator("[inert]").count(), 0);
  },
  async "O32 LiveAnnouncer repeats on request only"(p) {
    await wait(p, 500);
    await p.evaluate(() => {
      window.said = [];
      new MutationObserver((all) => all.forEach((m) => { if (m.target.nodeType === 3 || m.addedNodes.length) window.said.push(m.target.textContent); })).observe(document.querySelector("#root"), { childList: true, characterData: true, subtree: true });
    });
    for (const id of ["render", "render", "again", "change"]) { await p.click(`#${id}`); await wait(p, 200); }
    assert.deepEqual(await p.evaluate(() => window.said), ["Saved", "Deleted"]);
  },
  async "O33 toasts and notifications are readable"(p) {
    const check = async (locator, min) => { for (const el of await locator.all()) { const [text, bg] = await colors(el); assert.ok(contrast(text, bg) >= min, `${contrast(text, bg).toFixed(2)}: ${text} on ${bg}`); } };
    for (const variant of ["soft", "dark"]) {
      await p.click(`#${variant}`);
      await wait(p, 700);
      await check(p.getByText("Title"), 4.5);
      await check(p.getByText("Description"), 4.5);
    }
    await p.getByRole("button", { name: /Notifications/ }).click();
    await check(p.getByText("2m"), 4.5);
    await p.getByText("2m").hover();
    await wait(p);
    await check(p.getByText("2m"), 4.5);
  },
  async "O34 ModalContent's close button shows its focus"(p) {
    await wait(p);
    await p.keyboard.press("Tab");
    assert.equal(await active(p), "Close modal");
    assert.notEqual(await p.evaluate(() => getComputedStyle(document.activeElement).boxShadow), "none");
  },
  async "O35 Escape in a submenu keeps the menu when React owns the document"(p) {
    await p.click("#go");
    await p.getByRole("menuitem", { name: "File" }).focus();
    for (const key of ["ArrowDown", "ArrowRight"]) { await p.keyboard.press(key); await wait(p, 100); }
    assert.equal(await p.getByText("Mail").count(), 1);
    await p.keyboard.press("Escape");
    await wait(p, 100);
    assert.deepEqual([await p.getByText("Mail").count(), await p.getByText("Share").count()], [0, 1]);
  },
  async "O37 Dropdown itemClassName wins, equal labels are fine"(p) {
    const errors = [];
    p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await p.getByText("menu").click();
    assert.equal(await p.getByRole("menuitem").first().evaluate((el) => getComputedStyle(el).paddingLeft), "8px");
    assert.deepEqual([await p.getByRole("menuitem").count(), errors], [2, []]);
  },
  async "O39 Dropdown items can be links"(p) {
    await p.getByText("menu").click();
    await wait(p);
    await p.keyboard.press("ArrowDown");
    assert.equal(await focused(p), "Last");
    await p.keyboard.press("Home");
    await p.keyboard.press("Space");
    assert.deepEqual(await logs(p), ["docs"]);
    assert.match(p.url(), /there$/);
    await p.getByText("Off").waitFor({ state: "detached" });
  },
  async "O40 a tall context menu fits the screen"(p) {
    await p.mouse.click(300, 700, { button: "right" });
    await wait(p);
    const b = await onScreen(p, p.getByRole("menu"));
    near(b.bottom, 792);
  },
  async "O41 submenus fit on a phone"(p) {
    await p.setViewportSize({ width: 320, height: 640 });
    const share = p.getByRole("menuitem", { name: "Share this" });
    await p.getByRole("menuitem", { name: "File" }).click();
    await share.click();
    await onScreen(p, p.getByRole("menu").last());
    await onScreen(p, share);
    await p.keyboard.press("Escape");
    await p.keyboard.press("Escape");
    await p.click("#area", { button: "right" });
    await wait(p);
    await share.click();
    await onScreen(p, p.getByRole("menu").last());
  },
  async "O42 HoverCard reports only real changes"(p) {
    const hov = p.getByText("hov");
    await hov.hover();
    await p.mouse.move(5, 5);
    await wait(p);
    assert.deepEqual(await logs(p), []);
    await hov.hover();
    await wait(p);
    await p.getByText("card").hover();
    await wait(p);
    await p.mouse.move(5, 5);
    await wait(p);
    assert.deepEqual(await logs(p), ["true", "false"]);
  },
  async "O43 Tooltip flips, and its arrow points at the trigger"(p) {
    await p.locator("#tipped").focus();
    const tip = p.getByRole("tooltip");
    await tip.waitFor();
    const [bubble, trigger, arrow] = [await onScreen(p, tip), await box(p.locator("#tipped")), await box(tip.locator("[aria-hidden]"))];
    near(bubble.y, trigger.bottom + 8);
    assert.ok(arrow.x + arrow.w / 2 <= trigger.right, JSON.stringify([arrow, trigger]));
    near(arrow.bottom, bubble.y);
  },
  async "O44 Lightbox: a drag doesn't zoom, and moves the zoomed image"(p) {
    const img = p.getByAltText("Big");
    await wait(p, 800);
    const drag = async (dx, dy) => { await p.mouse.move(550, 400); await p.mouse.down(); for (let i = 1; i <= 5; i++) { await p.mouse.move(550 + (dx * i) / 5, 400 + (dy * i) / 5); await wait(p, 40); } await p.mouse.up(); await wait(p, 800); };
    const before = (await box(img)).w;
    await drag(30, 0);
    near((await box(img)).w, before);
    await p.mouse.click(550, 400);
    await wait(p, 900);
    const zoomed = await box(img);
    near(zoomed.w, before * 1.5);
    const stage = await box(img.locator(".."));
    assert.ok(zoomed.x < stage.x);
    await drag(400, 0);
    let b = await box(img);
    near(b.w, zoomed.w);
    near(b.x, stage.x, 3);
    await drag(-500, 0);
    near((await box(img)).right, stage.right, 3);
    await p.mouse.click(550, 400);
    await wait(p, 900);
    b = await box(img);
    near(b.w, before);
    near(b.x + b.w / 2, stage.x + stage.w / 2);
  },
  async "O45lightbox focus stays in the Lightbox at the last image"(p) {
    await p.getByRole("button", { name: "Next image" }).focus();
    await p.keyboard.press("Enter");
    await wait(p, 200);
    assert.equal(await active(p), "dialog");
  },
  async "O45tour focus stays in the tour on Back to step 1"(p) {
    await p.getByRole("button", { name: "Next" }).click();
    await p.getByRole("button", { name: "Back" }).focus();
    await p.keyboard.press("Enter");
    await wait(p, 200);
    assert.equal(await active(p), "dialog");
  },
  async "O45notes focus stays in the panel after Mark all read"(p) {
    await p.getByRole("button", { name: /Notifications/ }).click();
    await wait(p, 200);
    await p.getByRole("button", { name: "Mark all read" }).focus();
    await p.keyboard.press("Enter");
    await wait(p, 200);
    assert.equal(await active(p), "dialog");
  },
  async "O46 gallery buttons include the image's alt"(p) {
    await p.getByRole("button", { name: "Open image 1: Red bike" }).click();
    await wait(p);
    assert.equal(await p.getByRole("button", { name: "View image 1: Red bike" }).count(), 1);
    assert.equal(await p.getByRole("button", { name: "View image 2", exact: true }).count(), 1);
  },
  async "O47 a hidden tour target centres the card"(p) {
    await wait(p);
    assert.equal(await p.locator(".spot").count(), 0);
    const b = await box(p.getByRole("dialog"));
    near(b.x + b.w / 2, p.viewportSize().width / 2);
  },
  async "O48 a field in FloatingToolbar keeps its caret keys"(p) {
    await p.click("#field");
    for (const key of ["End", "ArrowLeft", "x", "Home", "y"]) await p.keyboard.press(key);
    assert.equal(await p.inputValue("#field"), "yabxc");
  },
  async "O49 separatorBefore works on a single item, once"(p) {
    assert.equal(await p.locator('[role="separator"]').count(), 2);
  },
  async "O50 LoadingOverlay gives focus back and announces outside aria-busy"(p) {
    await p.locator("#save").focus();
    await p.keyboard.press("Enter");
    await wait(p, 200);
    assert.equal(await p.getByRole("status").innerText(), "Loading...");
    assert.equal(await p.locator('[aria-busy="true"]').count(), 1);
    assert.equal(await p.locator('[aria-busy="true"] [role="status"]').count(), 0);
    await wait(p, 1500);
    assert.equal(await active(p), "save");
  },
  async "O51 a failing ModalButton action leaves the modal open without an unhandled error"(p) {
    await p.getByRole("button").click();
    await wait(p, 200);
    assert.deepEqual(await logs(p), []);
    assert.equal(await p.getByRole("button").isDisabled(), false);
  },
  async "O52 ModalButton waits for an async onClick"(p) {
    await p.getByRole("button").click();
    await wait(p, 100);
    assert.deepEqual(await logs(p), []);
    await wait(p, 2000);
    assert.deepEqual(await logs(p), ["saved", "closed"]);
  },
  async "O54 toasts sit in one live region, assertive for errors"(p) {
    const region = p.getByRole("region", { name: "Notifications" });
    const nested = () => region.locator('[role="status"],[role="alert"],[aria-live]').count();
    await p.click("#ok");
    assert.deepEqual([await region.getAttribute("aria-live"), await nested()], ["polite", 0]);
    await p.click("#bad");
    assert.deepEqual([await region.getAttribute("aria-live"), await nested()], ["assertive", 0]);
  },
};
