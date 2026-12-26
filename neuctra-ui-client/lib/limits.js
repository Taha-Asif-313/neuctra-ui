// Plan limits from the server: a number, or null for unlimited (the Owner plan).
export const isUnlimited = (limit) => limit == null;
export const hasStudio = (plan) => plan.studioCredits !== 0;
export const isUsedUp = ({ used, limit }) => !isUnlimited(limit) && used >= limit;
export const creditsLeft = ({ used, limit }) => (isUnlimited(limit) ? null : Math.max(0, limit - used));
export const formatLimit = (limit) => (isUnlimited(limit) ? "Unlimited" : limit.toLocaleString());
// The server's own caps (MAX_SITES and MAX_KEYS in neuctra-ui-server).
export const MAX_SITES = 20;
export const MAX_KEYS = 5;
