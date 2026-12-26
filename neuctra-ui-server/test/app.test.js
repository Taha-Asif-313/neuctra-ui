// End-to-end over HTTP with an in-memory stand-in for the Authix SDK: node --test test/
import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { createToken, readToken } from "../src/session.js";
import { fakeAuthix } from "./fake-authix.js";

const config = {
  production: false,
  authix: { appId: "app" },
  sessionSecret: "x".repeat(40),
  clientOrigins: ["http://localhost:3000"],
  cookieSameSite: "lax",
  adminToken: "a".repeat(40),
  accountUrl: "http://localhost:3000/account",
};

async function start() {
  const server = createApp({ config, authix: fakeAuthix() }).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://localhost:${server.address().port}`;
  let cookie = "";
  const call = async (method, path, body, headers = {}) => {
    const res = await fetch(base + path, {
      method,
      headers: { "content-type": "application/json", "x-neuctra-client": "1", cookie, ...headers },
      body: body && JSON.stringify(body),
    });
    const set = res.headers.get("set-cookie");
    if (set) cookie = set.split(";")[0];
    return { status: res.status, body: await res.json() };
  };
  const mcp = (key, message) => call("POST", "/mcp", { jsonrpc: "2.0", id: 1, ...message }, { authorization: `Bearer ${key}`, accept: "application/json, text/event-stream", cookie: "" });
  return { server, call, mcp };
}

test("session tokens reject tampering and expiry", () => {
  const token = createToken("s".repeat(40), { id: "u1", email: "a@b.co", name: "A", isVerified: true });
  assert.equal(readToken("s".repeat(40), token).id, "u1");
  assert.equal(readToken("t".repeat(40), token), null, "wrong secret");
  assert.equal(readToken("s".repeat(40), `${token.slice(0, -2)}xx`), null, "edited signature");
  assert.equal(readToken("s".repeat(40), token, Date.now() + 8 * 86400000), null, "expired");
});

test("sign up, verify, create a key, then use the hosted MCP", async () => {
  const { server, call, mcp } = await start();
  try {
    assert.equal((await call("POST", "/auth/signup", { name: "Ada", email: "ada@example.com", password: "short" })).status, 400);
    const signup = await call("POST", "/auth/signup", { name: "Ada", email: "Ada@Example.com", password: "correct horse" });
    assert.equal(signup.status, 201);
    assert.equal((await call("POST", "/auth/signup", { name: "Ada", email: "ada@example.com", password: "correct horse" })).status, 409);

    const me = await call("GET", "/auth/me");
    assert.equal(me.body.plan.id, "free");
    assert.equal(me.body.user.isVerified, false);

    // Unverified accounts cannot make keys (Authix refuses their user data).
    assert.equal((await call("POST", "/keys", { name: "laptop" })).status, 403);
    assert.equal((await call("POST", "/auth/verify-email", { otp: "000000" })).status, 400);
    assert.equal((await call("POST", "/auth/verify-email", { otp: "123456" })).status, 200);

    const created = await call("POST", "/keys", { name: "laptop" });
    assert.equal(created.status, 201);
    const { key } = created.body;
    assert.match(key, /^nui_live_/);
    const listed = await call("GET", "/keys");
    assert.equal(listed.body.keys.length, 1);
    assert.ok(!JSON.stringify(listed.body).includes(key), "the full key is never listed again");

    // CSRF: state changes without the client header are refused.
    assert.equal((await call("POST", "/keys", {}, { "x-neuctra-client": "" })).status, 403);

    assert.equal((await mcp("nui_live_" + "z".repeat(32), { method: "tools/list" })).status, 401, "unknown key");
    const tools = await mcp(key, { method: "tools/list" });
    assert.ok(tools.body.result.tools.some((t) => t.name === "neuctra-ui-sections"));

    const getPro = { method: "tools/call", params: { name: "neuctra-ui-sections", arguments: { action: "get", ids: ["authix-sign-in-split"] } } };
    const lockedResult = JSON.parse((await mcp(key, getPro)).body.result.content[0].text);
    assert.equal(lockedResult.locked?.[0]?.id, "authix-sign-in-split", "free plan: pro section is locked");

    const userId = me.body.user.id;
    assert.equal((await call("POST", "/admin/plan", { userId, plan: "pro" }, { authorization: "Bearer wrong" })).status, 401);
    assert.equal((await call("POST", "/admin/plan", { userId, plan: "pro" }, { authorization: `Bearer ${config.adminToken}` })).status, 200);
    const unlocked = JSON.parse((await mcp(key, getPro)).body.result.content[0].text);
    assert.ok(unlocked.sections[0]?.files?.["SignInSplit.jsx"], "pro plan: pro section returns its code");

    const usage = await call("GET", "/auth/me");
    assert.equal(usage.body.usage.used, 2, "only tools/call counts, not tools/list");

    const history = await call("GET", "/usage");
    const today = new Date().toISOString().slice(0, 10);
    assert.deepEqual(history.body.mcp, { months: [{ month: today.slice(0, 7), count: 2 }], days: [{ date: today, count: 2 }] });
    assert.deepEqual(history.body.studio, { months: [], days: [] });

    assert.equal((await call("DELETE", `/keys/${created.body.record.id}`)).status, 200);
    assert.equal((await mcp(key, { method: "tools/list" })).status, 401, "revoked key stops working");

    await call("POST", "/auth/logout");
    assert.equal((await call("GET", "/auth/me")).body.user, null, "signed out");
    assert.equal((await call("GET", "/usage")).status, 401, "usage needs a session");
    assert.equal((await call("POST", "/auth/login", { email: "ada@example.com", password: "wrong password" })).status, 401);
    assert.equal((await call("POST", "/auth/login", { email: "ada@example.com", password: "correct horse" })).status, 200);
  } finally {
    server.close();
  }
});

test("CORS preflight allows every method the account and studio routes use", async () => {
  const server = createApp({ config, authix: fakeAuthix() }).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  try {
    const res = await fetch(`http://localhost:${server.address().port}/studio/sites/x`, { method: "OPTIONS", headers: { origin: "http://localhost:3000", "access-control-request-method": "PUT" } });
    assert.equal(res.status, 204);
    const allowed = res.headers.get("access-control-allow-methods").split(/,\s*/);
    for (const method of ["GET", "POST", "PUT", "DELETE"]) assert.ok(allowed.includes(method), `${method} allowed`);
  } finally {
    server.close();
  }
});
