import { createHmac, timingSafeEqual } from "node:crypto";

// Authix keeps its session in a cookie on its own domain, which this server cannot
// read. So this server signs users in through Authix and issues its own session:
// an HMAC-signed, HttpOnly cookie. No database: the signature is the proof.
export const COOKIE = "nui_session";
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const sign = (secret, body) => createHmac("sha256", secret).update(body).digest("base64url");

export function createToken(secret, { id, email, name, isVerified }, now = Date.now()) {
  const body = Buffer.from(JSON.stringify({ id, email, name, isVerified: Boolean(isVerified), exp: now + MAX_AGE_MS })).toString("base64url");
  return `${body}.${sign(secret, body)}`;
}

export function readToken(secret, token, now = Date.now()) {
  if (typeof token !== "string") return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  const expected = Buffer.from(sign(secret, body));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const session = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    return session.exp > now ? session : null;
  } catch {
    return null;
  }
}

export function cookieOptions(config) {
  return {
    httpOnly: true,
    secure: config.production || config.cookieSameSite === "none",
    sameSite: config.cookieSameSite,
    domain: config.cookieDomain,
    path: "/",
    maxAge: MAX_AGE_MS,
  };
}
