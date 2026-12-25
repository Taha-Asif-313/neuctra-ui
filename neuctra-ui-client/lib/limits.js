// Plan limits from the server: a number, or null for unlimited (the Owner plan).
export const isUnlimited = (limit) => limit == null;
export const hasStudio = (plan) => plan.studioCredits !== 0;
export const isUsedUp = ({ used, limit }) => !isUnlimited(limit) && used >= limit;
export const creditsLeft = ({ used, limit }) => (isUnlimited(limit) ? null : Math.max(0, limit - used));
export const formatLimit = (limit) => (isUnlimited(limit) ? "Unlimited" : limit.toLocaleString());
