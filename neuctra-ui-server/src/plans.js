// Plans live in the Authix user's packageInfo, which only a secret key can write,
// so a user can never grant themselves Pro. Shape: { plan: "pro", expiresAt?: ISO date }.
// studioCredits: Studio generations and edits a month. A null limit means unlimited.
export const PLANS = {
  free: { id: "free", name: "Free", monthlyCalls: 300, proSections: false, studioCredits: 0 },
  pro: { id: "pro", name: "Pro", monthlyCalls: 20000, proSections: true, studioCredits: 30 },
  team: { id: "team", name: "Team", monthlyCalls: 100000, proSections: true, studioCredits: 150 },
  // Not sold: set only by scripts/seed-owner.js or POST /admin/plan.
  owner: { id: "owner", name: "Owner", monthlyCalls: null, proSections: true, studioCredits: null, internal: true },
};

/** True while `used` is under `limit`; a null limit never runs out. */
export const withinLimit = (used, limit) => limit == null || used < limit;

export function planFor(packageInfo, now = Date.now()) {
  const plan = PLANS[packageInfo?.plan];
  if (!plan) return PLANS.free;
  const expiresAt = packageInfo.expiresAt ? Date.parse(packageInfo.expiresAt) : null;
  return expiresAt && expiresAt < now ? PLANS.free : plan;
}

export const currentMonth = (now = new Date()) => now.toISOString().slice(0, 7);
