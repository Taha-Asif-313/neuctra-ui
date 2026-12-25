// Seeds the owner account on the unlimited "owner" plan.
//
//   npm run seed:owner                      # account already exists (signed up on the site)
//   OWNER_PASSWORD='...' npm run seed:owner # creates the account first if it does not exist
//
// Reads OWNER_EMAIL and OWNER_NAME (and the Authix settings) from .env. Safe to run again.
import { pathToFileURL } from "node:url";
import { NeuctraAuthix } from "@neuctra/authix";
import { loadConfig } from "../src/config.js";

export async function seedOwner({ authix, appId, email, name, password, log = console.log }) {
  email = email?.trim().toLowerCase();
  if (!email) throw new Error("Set OWNER_EMAIL.");

  const found = await authix.searchInAllAppUsers({ keys: { email }, limit: 5 });
  let user = (found?.data ?? found?.users ?? []).find((u) => u.email?.toLowerCase() === email);

  if (!user) {
    if (!password || password.length < 8) throw new Error(`No account for ${email}. Sign up on the site first, or pass OWNER_PASSWORD (8+ characters) to create it.`);
    ({ user } = await authix.signupUser({ name: name?.trim() || "Owner", email, password }));
    await authix.requestEmailVerificationOTP({ userId: user.id, email });
    log(`Created ${email}. A verification code was emailed: enter it on the account page.`);
  }

  // SDK 3.0.4 refuses updateUser without an explicit appId, despite its docs.
  await authix.updateUser({ userId: user.id, appId, packageInfo: { plan: "owner" } });
  log(`${email} (${user.id}) is now on the Owner plan: unlimited MCP calls and Studio credits.`);
  if (!user.isVerified) log("Verify the email on the account page to use API keys and Studio.");
  return user.id;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const config = loadConfig();
  seedOwner({ authix: new NeuctraAuthix(config.authix), appId: config.authix.appId, email: process.env.OWNER_EMAIL, name: process.env.OWNER_NAME, password: process.env.OWNER_PASSWORD }).catch((error) => {
    console.error(`Seeding failed: ${error?.message ?? error}`);
    process.exit(1);
  });
}
