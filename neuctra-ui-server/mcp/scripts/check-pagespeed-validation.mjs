// Self-check for the PageSpeed rules in validate-ui-code: node scripts/check-pagespeed-validation.mjs
import assert from "node:assert/strict";
import { validateUiCode } from "../src/utils/code-validation.mjs";

const perf = (code) => validateUiCode(code).violations.filter((v) => v.category === "pagespeed").map((v) => v.message);
const has = (code, text) => perf(code).some((m) => m.includes(text));

// Per-frame state through a named callback (the old Aceternity Compare autoplay).
assert.ok(has(`const animate = () => { setPos(p); ref.current = setTimeout(animate, 16); }; animate();`, "React state is set"));
assert.ok(has(`requestAnimationFrame(() => { setX(1); });`, "React state is set"));
// Not per frame: a 2s reset, timers that only touch DOM, motion values.
assert.ok(!has(`setTimeout(() => setCopied(false), 2000);`, "React state is set"));
assert.ok(!has(`requestAnimationFrame(() => el.setAttribute("x", 1)); const t = setTimeout(tick, 16);`, "React state is set"));
assert.ok(!has(`const x = useMotionValue(0); animate(x, [0, 100]);`, "React state is set"));

assert.ok(has(`const gl = canvas.getContext("webgl2");`, "WebGL"));
assert.ok(!has(`const inView = useInView(ref); const gl = canvas.getContext("webgl2");`, "WebGL"));

assert.ok(has(`<img src="/assets/hero.png" alt="" />`, "PNG/JPG"));
assert.ok(!has(`<img src="/assets/hero.webp" width={800} height={450} alt="" />`, "PNG/JPG"));
assert.ok(!has(`const og = "/og-image.png";`, "PNG/JPG"));
assert.ok(has(`<img src="/a.webp" alt="" />`, "without width and height"));

assert.ok(has(`<Script src="https://www.googletagmanager.com/gtag/js?id=G" strategy="afterInteractive" />`, "lazyOnload"));
assert.ok(!has(`<Script src="https://www.googletagmanager.com/gtag/js?id=G" strategy="lazyOnload" />`, "lazyOnload"));
assert.ok(has(`import { Poppins } from "next/font/google"; Poppins({ weight: ["100","200","300","400","500","600"] })`, "five weights"));

console.log("pagespeed validation: all checks passed");
