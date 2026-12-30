// Self-check for the PageSpeed and look rules in validate-ui-code: node scripts/check-pagespeed-validation.mjs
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

// The look: gradients, glow, blur, shadows, section lines, text on primary, corners.
const look = (code) => validateUiCode(code).violations.filter((v) => v.category === "look").map((v) => v.rule);
assert.deepEqual(look(`<div className="bg-gradient-to-r from-primary" />`), [43]);
assert.deepEqual(look(`<nav className="sticky top-0 backdrop-blur" />`), [43]);
assert.deepEqual(look(`<i className="hover:shadow-[0_0_20px] blur-2xl" />`), [43]);
assert.deepEqual(look(`<div className="rounded-xl shadow-lg" />`), [40]);
assert.deepEqual(look(`<section className="border-t"/><footer className="border-t py-8"/>`), [81]);
assert.deepEqual(look(`<div className="bg-primary p-4 text-foreground" />`), [78]);
assert.deepEqual(look(`<p>It's here</p><i className="bg-primary" /><p className="text-foreground rounded-[inherit]">It's fine</p>`), []);
assert.deepEqual(look(`:root { --primary-foreground: #09090b; }`), [78]);
assert.deepEqual(look(`<a className="rounded-[13px]"/>`), [82]);
assert.deepEqual(look(`<section className="py-20"><p className="bg-primary text-primary-foreground rounded-lg blur-none" onBlur={blur}>a blur of text</p></section><footer className="border-t rounded-2xl"/>`), []);
assert.deepEqual(look(`const grid = "linear-gradient(to right, currentColor 1px, transparent 1px)"; const x = { "shadow": 1 };`), []);

console.log("pagespeed and look validation: all checks passed");
