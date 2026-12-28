// Every setting comes from the environment. Missing required values fail at
// startup, so a misconfigured deploy never serves half-working auth.

const env = process.env;

function required(name) {
  const value = env[name];
  if (!value) throw new Error(`Missing environment variable ${name}. See .env.example.`);
  return value;
}

export function loadConfig() {
  const sessionSecret = required("SESSION_SECRET");
  if (sessionSecret.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters.");
  const authixKey = required("AUTHIX_SECRET_KEY");
  if (!authixKey.startsWith("sk_")) throw new Error("AUTHIX_SECRET_KEY must be a secret key (sk_live_...): this server is the only Authix caller.");

  return {
    production: env.NODE_ENV === "production",
    authix: { baseUrl: required("AUTHIX_URL"), appId: required("AUTHIX_APP_ID"), apiKey: authixKey },
    sessionSecret,
    // Sites allowed to call the account API with cookies, e.g. https://ui.neuctra.com
    clientOrigins: required("CLIENT_ORIGINS").split(",").map((origin) => origin.trim()).filter(Boolean),
    // "lax" when the client and this API share a site (ui.neuctra.com + server.ui.neuctra.com); "none" across sites.
    cookieSameSite: env.COOKIE_SAMESITE === "none" ? "none" : "lax",
    cookieDomain: env.COOKIE_DOMAIN || undefined,
    // Optional until payments are connected: lets you set plans by hand (POST /admin/plan).
    adminToken: env.ADMIN_TOKEN && env.ADMIN_TOKEN.length >= 32 ? env.ADMIN_TOKEN : null,
    accountUrl: env.ACCOUNT_URL || "https://ui.neuctra.com/account",
    // "Continue with Google / GitHub": a provider is on when its client id and secret are set.
    // This API's public URL, for the OAuth callback (defaults to the request's host).
    apiUrl: env.API_URL ? env.API_URL.replace(/\/$/, "") : null,
    // Studio's AI. Without a key the rest of the server runs and Studio answers "not configured".
    groq: {
      apiKey: env.GROQ_API_KEY || null,
      model: env.GROQ_MODEL || "openai/gpt-oss-120b",
      // Studio's own pacing for the shared key: all of Groq's free 8,000 a minute for the whole account.
      tokensPerMinute: Number(env.STUDIO_TOKENS_PER_MINUTE) || 8000,
    },
  };
}
