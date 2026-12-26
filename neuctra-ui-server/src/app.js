import express from "express";
import cookieParser from "cookie-parser";
import { timingSafeEqual } from "node:crypto";
import { NeuctraAuthix } from "@neuctra/authix";
import { loadConfig } from "./config.js";
import { COOKIE, cookieOptions, createToken, readToken } from "./session.js";
import { createAccounts, USAGE } from "./accounts.js";
import { PLANS } from "./plans.js";
import { mcpHandler } from "./mcp.js";
import { StudioError, createStudioAI } from "./studio.js";
import { registerStudioRoutes } from "./studio-routes.js";
import { isVerified, registerOAuthRoutes } from "./oauth.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const text = (value, max) => (typeof value === "string" && value.trim() && value.length <= max ? value.trim() : null);
const password = (value) => (typeof value === "string" && value.length >= 8 && value.length <= 128 ? value : null);
const otp = (value) => (typeof value === "string" && /^[0-9A-Za-z]{4,10}$/.test(value) ? value : null);

/** Builds the app. Tests pass a fake Authix client, a fake Studio AI. */
export function createApp({ config = loadConfig(), authix, studioAI } = {}) {
  authix ??= new NeuctraAuthix(config.authix);
  studioAI ??= createStudioAI(config.groq);
  const accounts = createAccounts(authix);
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  const fail = (res, status, message, code, extra) => res.status(status).json({ error: { message, ...(code && { code }), ...extra } });
  const startSession = (res, user) => res.cookie(COOKIE, createToken(config.sessionSecret, user), cookieOptions(config));
  // Wraps async routes so a failed Authix call becomes a clean error, never a crash or a leaked stack.
  const route = (handler) => async (req, res, next) => {
    try {
      await handler(req, res, next);
    } catch (error) {
      // Studio's AI errors carry their own message (and a retryAfter when pacing).
      if (error instanceof StudioError) return fail(res, error.status, error.message, error.code, error.extra);
      const status = error?.status >= 400 && error.status < 500 ? error.status : 502;
      if (status === 502) console.error("Authix call failed:", error?.message ?? error);
      fail(res, status, status === 502 ? "The account service is unavailable. Try again in a moment." : error.message, error?.code);
    }
  };

  // The hosted MCP: any origin (agents are not browsers), no cookies, its own API-key auth.
  app.options("/mcp", (req, res) => {
    res.set({ "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "authorization, x-api-key, content-type, mcp-protocol-version" }).sendStatus(204);
  });
  app.post("/mcp", express.json({ limit: "1mb" }), (req, res, next) => {
    res.set("Access-Control-Allow-Origin", "*");
    next();
  }, route(mcpHandler(accounts, config, authix)));
  app.all("/mcp", route(mcpHandler(accounts, config, authix)));

  // The account API: cookies, from the Neuctra UI site only.
  app.use((req, res, next) => {
    const origin = req.get("origin");
    if (origin && config.clientOrigins.includes(origin)) {
      res.set({ "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Credentials": "true", Vary: "Origin" });
      if (req.method === "OPTIONS") {
        return res.set({ "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE", "Access-Control-Allow-Headers": "content-type, x-neuctra-client" }).sendStatus(204);
      }
    }
    next();
  });
  // Studio sends a project's code (a page is ~20-60 KB); everything else stays small.
  app.use("/studio", express.json({ limit: "300kb" }));
  app.use(express.json({ limit: "20kb" }), cookieParser());

  // CSRF: browsers cannot add a custom header cross-site without a CORS preflight, which
  // only the client origins pass. So every state change must carry it.
  app.use((req, res, next) => {
    if (req.method !== "GET" && req.get("x-neuctra-client") !== "1") return fail(res, 403, "Missing x-neuctra-client header.");
    next();
  });

  const signedIn = (req, res, next) => {
    req.session = readToken(config.sessionSecret, req.cookies?.[COOKIE]);
    if (!req.session) return fail(res, 401, "Sign in first.", "SIGNED_OUT");
    next();
  };

  app.get("/health", (req, res) => res.json({ ok: true }));
  app.get("/plans", (req, res) => res.json({ plans: Object.values(PLANS).filter((plan) => !plan.internal) }));

  app.post("/auth/signup", route(async (req, res) => {
    const name = text(req.body?.name, 80);
    const email = text(req.body?.email, 254)?.toLowerCase();
    const pass = password(req.body?.password);
    if (!name || !email || !EMAIL.test(email) || !pass) return fail(res, 400, "Enter your name, a valid email and a password of 8 to 128 characters.");
    const { user } = await authix.signupUser({ name, email, password: pass });
    await authix.requestEmailVerificationOTP({ userId: user.id, email: user.email });
    startSession(res, user);
    res.status(201).json({ user: { id: user.id, name: user.name, email: user.email, isVerified: Boolean(user.isVerified) } });
  }));

  app.post("/auth/login", route(async (req, res) => {
    const email = text(req.body?.email, 254)?.toLowerCase();
    const pass = typeof req.body?.password === "string" ? req.body.password : null;
    if (!email || !pass) return fail(res, 400, "Enter your email and password.");
    // The SDK rethrows login failures as plain Errors: only Authix's own refusals mean bad credentials.
    let result;
    try {
      result = await authix.loginUser({ email, password: pass });
    } catch (error) {
      if (/invalid credentials/i.test(error?.message ?? "")) return fail(res, 401, "That email and password do not match.", "INVALID_CREDENTIALS");
      throw error;
    }
    if (!result?.user) return fail(res, 401, "That email and password do not match.", "INVALID_CREDENTIALS");
    // Accounts made through Google/GitHub are verified by the provider (extraInfo.emailVerifiedBy).
    const verified = isVerified(result.user);
    startSession(res, { ...result.user, isVerified: verified });
    res.json({ user: { id: result.user.id, name: result.user.name, email: result.user.email, isVerified: verified } });
  }));

  registerOAuthRoutes(app, { authix, config, startSession });

  app.post("/auth/logout", (req, res) => {
    res.clearCookie(COOKIE, { ...cookieOptions(config), maxAge: undefined });
    res.json({ ok: true });
  });

  // Signed out is a normal answer here (200, user: null): a 401 would log a console error on every visit.
  app.get("/auth/me", route(async (req, res) => {
    const session = readToken(config.sessionSecret, req.cookies?.[COOKIE]);
    if (!session) return res.json({ user: null });
    accounts.profile.forget(session.id);
    const { user, plan } = await accounts.profile(session.id);
    if (!user || user.isActive === false) return res.json({ user: null });
    const used = await accounts.getUsage(user.id);
    res.json({
      user: { id: user.id, name: user.name, email: user.email, isVerified: isVerified(user) },
      plan,
      usage: { used, limit: plan.monthlyCalls },
    });
  }));

  // The dashboard's charts. Apart from /auth/me, which every page load waits for.
  app.get("/usage", signedIn, route(async (req, res) => {
    const [mcp, studio] = await Promise.all([accounts.usageHistory(req.session.id), accounts.usageHistory(req.session.id, USAGE.studio)]);
    res.json({ mcp, studio });
  }));

  app.post("/auth/verify-email/send", signedIn, route(async (req, res) => {
    await authix.requestEmailVerificationOTP({ userId: req.session.id, email: req.session.email });
    res.json({ ok: true });
  }));

  app.post("/auth/verify-email", signedIn, route(async (req, res) => {
    const code = otp(req.body?.otp);
    if (!code) return fail(res, 400, "Enter the code from the email.");
    await authix.verifyEmail({ email: req.session.email, otp: code });
    startSession(res, { ...req.session, isVerified: true });
    res.json({ ok: true });
  }));

  app.post("/auth/forgot-password", route(async (req, res) => {
    const email = text(req.body?.email, 254)?.toLowerCase();
    if (!email || !EMAIL.test(email)) return fail(res, 400, "Enter a valid email.");
    await authix.requestResetUserPasswordOTP({ email });
    res.json({ ok: true }); // Same answer whether or not the account exists.
  }));

  app.post("/auth/reset-password", route(async (req, res) => {
    const email = text(req.body?.email, 254)?.toLowerCase();
    const code = otp(req.body?.otp);
    const pass = password(req.body?.newPassword);
    if (!email || !code || !pass) return fail(res, 400, "Enter your email, the code and a new password of 8 to 128 characters.");
    await authix.resetUserPassword({ email, otp: code, newPassword: pass });
    res.json({ ok: true });
  }));

  app.get("/keys", signedIn, route(async (req, res) => res.json({ keys: await accounts.listKeys(req.session.id) })));

  app.post("/keys", signedIn, route(async (req, res) => {
    if (!req.session.isVerified) return fail(res, 403, "Verify your email before creating an API key.", "EMAIL_NOT_VERIFIED");
    const name = text(req.body?.name, 60) ?? "Default";
    const result = await accounts.createKey(req.session.id, name);
    if (result.error) return fail(res, 409, result.error, "KEY_LIMIT");
    res.status(201).json(result);
  }));

  app.delete("/keys/:id", signedIn, route(async (req, res) => {
    if (!(await accounts.revokeKey(req.session.id, req.params.id))) return fail(res, 404, "No such key.");
    res.json({ ok: true });
  }));

  // shortcut: manual plan changes until a payment provider's webhook sets them; replace with that webhook.
  app.post("/admin/plan", route(async (req, res) => {
    const given = Buffer.from(req.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "");
    const expected = Buffer.from(config.adminToken ?? "");
    if (!config.adminToken || given.length !== expected.length || !timingSafeEqual(given, expected)) return fail(res, 401, "Not allowed.");
    const userId = text(req.body?.userId, 100);
    const plan = req.body?.plan;
    if (!userId || !PLANS[plan]) return fail(res, 400, `Pass userId and plan (${Object.keys(PLANS).join(", ")}).`);
    const expiresAt = req.body?.expiresAt && !Number.isNaN(Date.parse(req.body.expiresAt)) ? req.body.expiresAt : undefined;
    // SDK 3.0.4 refuses updateUser without an explicit appId, despite its docs.
    await authix.updateUser({ userId, appId: config.authix.appId, packageInfo: { plan, ...(expiresAt && { expiresAt }) } });
    accounts.profile.forget(userId);
    res.json({ ok: true, userId, plan, ...(expiresAt && { expiresAt }) });
  }));

  registerStudioRoutes(app, { authix, accounts, ai: studioAI, route, fail, signedIn, secret: config.sessionSecret });

  app.use((req, res) => fail(res, 404, "Not found."));
  return app;
}

// Vercel's Express preset uses this file as the entry and needs a default export.
// A handler (not createApp() at import) keeps tests and local.js free of env checks.
let vercelApp;
export default function handler(req, res) {
  vercelApp ??= createApp();
  return vercelApp(req, res);
}
