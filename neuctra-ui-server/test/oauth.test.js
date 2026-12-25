// Continue with Google / GitHub through Authix, with a fake Authix: node --test test/
import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { fakeAuthix } from "./fake-authix.js";

const config = {
  production: false,
  authix: { appId: "app" },
  sessionSecret: "x".repeat(40),
  clientOrigins: ["http://localhost:3000"],
  cookieSameSite: "lax",
  accountUrl: "http://localhost:3000/account",
};

async function start(authix = fakeAuthix()) {
  const server = createApp({ config, authix }).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://localhost:${server.address().port}`;
  // start -> Authix (simulated: it redirects back with `result`) -> callback.
  const signIn = async (provider, { next, result, nonce } = {}) => {
    const begin = await fetch(`${base}/auth/oauth/${provider}${next ? `?next=${encodeURIComponent(next)}` : ""}`, { redirect: "manual" });
    const to = new URL(begin.headers.get("location"));
    const stateCookie = (begin.headers.get("set-cookie") ?? "").split(";")[0];
    const back = new URL(to.searchParams.get("redirect_url") ?? `${base}/auth/oauth/callback`);
    if (nonce) back.searchParams.set("s", nonce);
    for (const [key, value] of Object.entries(result ?? {})) back.searchParams.set(key, value);
    const res = await fetch(back, { redirect: "manual", headers: { cookie: stateCookie } });
    const session = (res.headers.getSetCookie?.() ?? []).find((c) => c.startsWith("nui_session="))?.split(";")[0];
    return { authorize: to, location: res.headers.get("location"), session };
  };
  const me = async (session) => (await (await fetch(`${base}/auth/me`, { headers: { cookie: session } })).json()).user;
  return { server, signIn, me, base, authix };
}

test("success: the one-time code becomes a session and lands on next", async () => {
  const { server, signIn, me, authix } = await start();
  try {
    const { user } = await authix.signupUser({ name: "Ada", email: "ada@example.com", password: "pw" });
    const code = authix.issueSignInCode(user.id);
    const { authorize, location, session } = await signIn("google", { next: "/dashboard/keys", result: { authix_signin: "success", method: "google", authix_code: code } });
    assert.equal(authorize.origin + authorize.pathname, "https://authix.test/api/signin/google/start");
    assert.match(authorize.searchParams.get("redirect_url"), /\/auth\/oauth\/callback\?s=/);
    assert.equal(location, "http://localhost:3000/dashboard/keys");
    const signedIn = await me(session);
    assert.equal(signedIn.id, user.id);
    assert.equal(signedIn.isVerified, true);
  } finally { server.close(); }
});

test("refuses reused codes, a missing nonce, Authix errors and open redirects", async () => {
  const { server, signIn, authix, base } = await start();
  try {
    const { user } = await authix.signupUser({ name: "Ada", email: "ada@example.com", password: "pw" });
    const code = authix.issueSignInCode(user.id);
    const ok = { authix_signin: "success", authix_code: code };
    assert.equal((await signIn("github", { result: ok, next: "//evil.example" })).location, "http://localhost:3000/dashboard");
    const reused = await signIn("github", { result: ok });
    assert.equal(reused.location, "http://localhost:3000/login?error=expired");
    assert.equal(reused.session, undefined);

    // A code someone else got, replayed in a browser that never started sign-in (login CSRF).
    const forged = await signIn("github", { result: { authix_signin: "success", authix_code: authix.issueSignInCode(user.id) }, nonce: "wrong" });
    assert.equal(forged.location, "http://localhost:3000/login?error=expired");

    assert.equal((await signIn("google", { result: { authix_signin: "error", reason: "EMAIL_NOT_VERIFIED" } })).location, "http://localhost:3000/login?error=email_unverified");
    assert.equal((await signIn("google", { result: { authix_signin: "error", reason: "PROVIDER_ERROR" } })).location, "http://localhost:3000/login?error=failed");
    assert.equal((await fetch(`${base}/auth/oauth/twitter`, { redirect: "manual" })).headers.get("location"), "http://localhost:3000/login?error=provider_unavailable");

    assert.deepEqual((await (await fetch(`${base}/auth/providers`)).json()).providers, ["google", "github"]);
    authix.signInMethods = { password: true, google: false, github: true };
    assert.deepEqual((await (await fetch(`${base}/auth/providers`)).json()).providers, ["github"]);
  } finally { server.close(); }
});
