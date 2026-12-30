/* Shared by the *.test.mjs files. `p` is the Playwright page. */
export const boxes = (p) => p.locator("input").evaluateAll((all) => all.map((el) => el.value || "_").join(""));
export const logs = (p) => p.evaluate(() => window.log);
export const focused = (p) => p.evaluate(() => document.activeElement.innerText.trim());
export const wait = (p, ms = 350) => p.waitForTimeout(ms);

/** Pixel colours of an element: [r, g, b] of its text and of the first solid background behind it, tints included. */
export const colors = (locator) =>
  locator.evaluate((el) => {
    const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const stack = [];
    for (let node = el; node; node = node.parentElement) stack.unshift(getComputedStyle(node).backgroundColor);
    const read = () => [...c.getImageData(0, 0, 1, 1).data].slice(0, 3);
    c.fillStyle = "#fff";
    c.fillRect(0, 0, 1, 1);
    for (const color of stack) { c.fillStyle = color; c.fillRect(0, 0, 1, 1); }
    const background = read();
    c.fillStyle = getComputedStyle(el).color;
    c.fillRect(0, 0, 1, 1);
    return [read(), background];
  });
const luminance = ([r, g, b]) => [r, g, b].map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
/** WCAG contrast of two [r, g, b] colours. */
export const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
