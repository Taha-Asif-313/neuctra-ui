import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

// "Continue with Google / GitHub" through Authix (dashboard -> Sign-in methods).
// Authix runs the provider flow and sends the browser back here with a one-time
// authix_code; this server swaps it (secret key) for the user and starts its own session.
const PROVIDERS = ["google", "github"];
const STATE_COOKIE = "nui_oauth";
const STATE_TTL_MS = 10 * 60 * 1000;

// Authix error reasons -> the codes the site's login page knows.
const REASONS = {
  CANCELLED: "cancelled",
  EMAIL_NOT_VERIFIED: "email_unverified",
  ACCOUNT_DISABLED: "disabled",
  PROVIDER_DISABLED: "provider_unavailable",
};

const sign = (secret, body) => createHmac("sha256", secret).update(`oauth.${body}`).digest("base64url");

function seal(secret, data) {
  const body = Buffer.from(JSON.stringify(data)).toString("base64url");
  return `${body}.${sign(secret, body)}`;
}

function unseal(secret, token) {
  const [body, signature] = String(token ?? "").split(".");
  if (!body || !signature) return null;
  const a = Buffer.from(sign(secret, body));
  const b = Buffer.from(signature);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    return data.exp > Date.now() ? data : null;
  } catch {
    return null;
  }
}

// Only same-site paths: an absolute URL here would be an open redirect.
const safeNext = (value) => (typeof value === "string" && /^\/(?!\/)[\w\-./?=&%#]*$/.test(value) ? value : "/dashboard");
const isVerified = (user) => Boolean(user?.isVerified || user?.extraInfo?.emailVerifiedBy);

export function registerOAuthRoutes(app, { authix, config, startSession }) {
  // Where the site lives: sign-in ends there (ACCOUNT_URL's origin, e.g. https://ui.neuctra.com).
  const site = new URL(config.accountUrl || "https://ui.neuctra.com/account").origin;
  const stateCookie = { httpOnly: true, secure: config.production, sameSite: "lax", path: "/auth/oauth", maxAge: STATE_TTL_MS };
  // Add this to the Authix app's Redirect URLs: <API_URL>/auth/oauth/callback.
  const callbackUrl = (req) => `${config.apiUrl || `${req.protocol}://${req.get("host")}`}/auth/oauth/callback`;
  const backToLogin = (res, code) => res.redirect(302, `${site}/login?error=${code}`);

  app.get("/auth/providers", async (req, res) => {
    try {
      const { methods = {} } = await authix.getSignInMethods();
      res.json({ providers: PROVIDERS.filter((name) => methods[name]) });
    } catch {
      res.json({ providers: [] });
    }
  });

  app.get("/auth/oauth/callback", async (req, res) => {
    const saved = unseal(config.sessionSecret, req.cookies?.[STATE_COOKIE]);
    res.clearCookie(STATE_COOKIE, { ...stateCookie, maxAge: undefined });
    if (req.query.authix_signin === "error") return backToLogin(res, REASONS[req.query.reason] ?? "failed");
    if (!saved || saved.nonce !== req.query.s || typeof req.query.authix_code !== "string") return backToLogin(res, "expired");

    try {
      const { user } = await authix.exchangeSignInCode({ code: req.query.authix_code });
      startSession(res, { id: user.id, email: user.email, name: user.name, isVerified: isVerified(user) });
      res.redirect(302, `${site}${saved.next}`);
    } catch (error) {
      console.error("OAuth sign-in failed:", error?.message ?? error);
      backToLogin(res, "expired");
    }
  });

  app.get("/auth/oauth/:provider", (req, res) => {
    const provider = req.params.provider;
    if (!PROVIDERS.includes(provider)) return backToLogin(res, "provider_unavailable");
    // The nonce ties the callback to this browser, so nobody can sign a victim into their own account.
    const nonce = randomBytes(24).toString("base64url");
    res.cookie(STATE_COOKIE, seal(config.sessionSecret, { nonce, next: safeNext(req.query.next), exp: Date.now() + STATE_TTL_MS }), stateCookie);
    res.redirect(302, authix.oauthSignInUrl({ provider, redirectUrl: `${callbackUrl(req)}?s=${nonce}` }));
  });
}

export { isVerified };
