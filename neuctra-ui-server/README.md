# neuctra-ui-server

The Neuctra UI backend: accounts through Neuctra Authix, API keys, plans, and the hosted MCP that unlocks Pro sections. One Express app that runs on Node (`npm start`) or as a serverless function on Vercel.

## How it fits together

- **Authix is called only from this server**, with a secret key. The browser never talks to Authix. Authix keeps its session in a cookie on its own domain, which this server cannot read, so this server signs users in through Authix and issues its own signed, HttpOnly session cookie (`nui_session`).
- **Plans** live in the Authix user's `packageInfo` (`{ plan: "pro", expiresAt? }`). Only a secret key can write it, so users can never give themselves Pro. Limits are in [src/plans.js](src/plans.js).
- **API keys** are stored hashed (SHA-256) in each user's Authix user data, category `api_keys`. The full key is shown once. Up to 5 per user.
- **Usage**: each MCP `tools/call` counts against the plan's monthly limit (category `usage`). `initialize` and `tools/list` are free.
- **MCP** (tools and data in [mcp/](mcp/README.md)) at `POST /mcp` with `Authorization: Bearer nui_live_...`. Free keys get the free sections; Pro and Team keys also get the code of Pro sections (`neuctra-ui-design` with `sections`). Studio is hidden: its page and saved projects still work, but `open-neuctra-studio-project` is off unless the config has `studioTool: true`.

## Pro sections stay private

Pro section sources live in `sections-pro/<id>/` (same format as `mcp/sections/`). `npm run sync-sections` lists them in the public `mcp/data/sections.json` **without code** and writes their code to `data/sections-pro.json` here.

Both `sections-pro/` and `data/sections-pro.json` are git-ignored in the public `neuctra-ui` repository. Keep them in a private repository. Without `data/sections-pro.json` the server still runs, and Pro sections stay locked.

## Run locally

```bash
cp .env.example .env   # fill in your Authix app id, secret key and a SESSION_SECRET
npm install
npm run dev            # http://localhost:4000
npm test               # end-to-end tests against an in-memory Authix stand-in, then the MCP checks
npm run sync           # refresh the MCP data after changing components, sections or the catalogue
```

In the Authix dashboard, leave the app's **allowed origins empty**: this server calls Authix without an Origin header, and serverless hosts have no fixed IP to allow.

The site (`neuctra-ui-client`) needs `NEXT_PUBLIC_NEUCTRA_API_URL=http://localhost:4000`.

## Deploy to Vercel

1. New project, root directory `neuctra-ui-server`, Framework Preset **Express**. The MCP is in `mcp/`, so nothing outside this folder is needed.
2. Set the variables from `.env.example`, with `NODE_ENV=production`.
3. Put the API on a subdomain of the site, such as `server.ui.neuctra.com`, so the session cookie works with `COOKIE_SAMESITE=lax`. On a different domain use `COOKIE_SAMESITE=none` (HTTPS only).
4. Vercel uses `src/app.js` as the entry: its default export is the request handler.

### Continue with Google / GitHub

Turn Google and/or GitHub on in the Authix dashboard (Sign-in methods); each button appears only when Authix reports it enabled (`GET /auth/providers`). Set `API_URL` and add `<API_URL>/auth/oauth/callback` (e.g. `https://server.ui.neuctra.com/auth/oauth/callback`) to the app's Redirect URLs.

Authix runs the provider flow and redirects back with a one-time `authix_code`; this server swaps it with its secret key (`exchangeSignInCode`) for the user and starts its own session. A signed nonce cookie ties the callback to the browser that started it.

On any other Node host: `npm start` (`PORT` defaults to 4000).

## Endpoints

| Method | Path | |
|---|---|---|
| POST | `/auth/signup` | `{ name, email, password }`; emails a verification code |
| POST | `/auth/login` | `{ email, password }` |
| POST | `/auth/logout` | |
| GET | `/auth/providers` | `{ providers: ["google", "github"] }`: the configured OAuth providers |
| GET | `/auth/oauth/:provider?next=/path` | starts Google/GitHub sign-in; the callback returns to the site at `next` |
| GET | `/auth/me` | `{ user, plan, usage }`, or `{ user: null }` when signed out |
| POST | `/auth/verify-email/send` | resend the code |
| POST | `/auth/verify-email` | `{ otp }` |
| POST | `/auth/forgot-password` | `{ email }` |
| POST | `/auth/reset-password` | `{ email, otp, newPassword }` |
| GET / POST | `/keys` | list / create `{ name }` (verified email required) |
| DELETE | `/keys/:id` | revoke |
| POST | `/mcp` | hosted MCP (API key) |
| GET | `/plans`, `/health` | |
| POST | `/admin/plan` | set a plan by hand (below) |

Every non-GET call from the browser must send `x-neuctra-client: 1` (CSRF guard), and only `CLIENT_ORIGINS` get CORS with cookies.

## Setting a plan by hand (until payments are connected)

Set `ADMIN_TOKEN` (32+ random characters), then:

```bash
curl -X POST https://server.ui.neuctra.com/admin/plan \
  -H "authorization: Bearer $ADMIN_TOKEN" -H "x-neuctra-client: 1" -H "content-type: application/json" \
  -d '{"userId":"<authix user id>","plan":"pro","expiresAt":"2027-01-31"}'
```

A payment provider's webhook should replace this endpoint.

## Known limits

- Key and plan lookups are cached for 60 seconds per serverless instance, so a revoked key or a downgrade can keep working for up to a minute on other instances.
- Usage counting is best effort under heavy parallel calls (a lost write race drops one count).
- Authix rate limits sign-in per IP and email, and allows 300 requests per minute per IP overall. Every user reaches Authix through this server's IP, so that global cap applies to all of them together.

## Owner account (unlimited)

The `owner` plan has no limits on hosted MCP calls or Studio credits and is never listed on `/plans`. To put your account on it, set `OWNER_EMAIL` (and optionally `OWNER_NAME`) in `.env`, then:

```bash
npm run seed:owner                              # the account already exists (signed up on the site)
OWNER_PASSWORD='your-password' npm run seed:owner  # or create it first
```

It is safe to run again. A new account still has to verify its email on the account page before it can use API keys and Studio.
