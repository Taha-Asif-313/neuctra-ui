import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { withinLimit } from "../src/plans.js";
import { normalizeSpec } from "../src/studio.js";
import { seedOwner } from "../scripts/seed-owner.js";
import { fakeAuthix } from "./fake-authix.js";

test("withinLimit treats null as unlimited", () => {
  assert.equal(withinLimit(5, 5), false);
  assert.equal(withinLimit(4, 5), true);
  assert.equal(withinLimit(1e9, null), true);
  assert.equal(withinLimit(0, 0), false);
});

test("seed-owner creates or finds the owner, who then has no limits", async () => {
  const authix = fakeAuthix();
  const quiet = () => {};
  await assert.rejects(seedOwner({ authix, appId: "app", email: "owner@example.com", log: quiet }), /Sign up on the site first/);
  const id = await seedOwner({ authix, appId: "app", email: " Owner@Example.com ", name: "Owner", password: "correct horse", log: quiet });
  assert.equal(await seedOwner({ authix, appId: "app", email: "owner@example.com", log: quiet }), id, "second run finds the same account");

  const config = { production: false, authix: { appId: "app" }, sessionSecret: "x".repeat(40), clientOrigins: [], cookieSameSite: "lax", adminToken: null, accountUrl: "" };
  const studioAI = { async generate(brief) { return normalizeSpec({ business: { name: brief.name }, hero: { headline: "Hi" } }); } };
  const server = createApp({ config, authix, studioAI }).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://localhost:${server.address().port}`;
  let cookie = "";
  const call = async (method, path, body) => {
    const res = await fetch(base + path, { method, headers: { "content-type": "application/json", "x-neuctra-client": "1", cookie }, body: body && JSON.stringify(body) });
    const set = res.headers.get("set-cookie");
    if (set) cookie = set.split(";")[0];
    return { status: res.status, body: await res.json() };
  };
  try {
    assert.ok(!(await call("GET", "/plans")).body.plans.some((plan) => plan.id === "owner"), "owner plan is not advertised");
    await call("POST", "/auth/login", { email: "owner@example.com", password: "correct horse" });
    await call("POST", "/auth/verify-email", { otp: "123456" });
    const me = (await call("GET", "/auth/me")).body;
    assert.equal(me.plan.id, "owner");
    assert.equal(me.usage.limit, null);

    const brief = { name: "Bright Dental", offer: "Family dentistry: check-ups, cleaning, fillings and whitening." };
    for (let n = 0; n < 32; n++) assert.equal((await call("POST", "/studio/generate", { brief })).status, 200, `generation ${n + 1} allowed`);
    assert.deepEqual((await call("GET", "/studio/credits")).body.credits, { used: 32, limit: null });
  } finally {
    server.close();
  }
});
