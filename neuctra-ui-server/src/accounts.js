import { createHash, randomBytes } from "node:crypto";
import { currentMonth, planFor, withinLimit } from "./plans.js";

// Per-user records in Authix user data (secret key, so every call names the user).
const KEYS = "api_keys";
export const USAGE = { mcp: "usage", studio: "studio_usage" };
export const MAX_KEYS = 5;
const TTL_MS = 60_000;

export const hashKey = (key) => createHash("sha256").update(key).digest("hex");
const looksLikeKey = (key) => typeof key === "string" && /^nui_live_[A-Za-z0-9_-]{32,}$/.test(key);

// shortcut: per-instance memory cache, so a revoked key or changed plan can still work
// for up to a minute on other serverless instances; move to a shared store (KV/Redis) if that matters.
function cached(fn) {
  const entries = new Map();
  const get = async (id) => {
    const hit = entries.get(id);
    if (hit && hit.until > Date.now()) return hit.value;
    const value = await fn(id);
    entries.set(id, { value, until: Date.now() + TTL_MS });
    return value;
  };
  get.forget = (id) => entries.delete(id);
  return get;
}

export function createAccounts(authix) {
  const profile = cached(async (userId) => {
    const { user } = await authix.getUserProfile({ userId });
    return { user, plan: planFor(user?.packageInfo) };
  });

  const keyOwner = cached(async (keyHash) => {
    const { data = [] } = await authix.searchInAllAppUsersData({ category: KEYS, keys: { keyHash }, limit: 1 });
    return data[0] ? { userId: data[0].userId, keyId: data[0].id } : null;
  });

  async function listKeys(userId) {
    const { data = [] } = await authix.getUserData({ userId, category: KEYS, limit: MAX_KEYS * 2 });
    return data.map(({ id, name, prefix, createdAt }) => ({ id, name, prefix, createdAt }));
  }

  async function createKey(userId, name) {
    if ((await listKeys(userId)).length >= MAX_KEYS) return { error: `You can have up to ${MAX_KEYS} keys. Revoke one first.` };
    const key = `nui_live_${randomBytes(24).toString("base64url")}`;
    // Only the hash is stored: the key is shown once and cannot be read back.
    const { data } = await authix.addUserData({ userId, dataCategory: KEYS, data: { name, prefix: key.slice(0, 13), keyHash: hashKey(key) } });
    return { key, record: { id: data.id, name, prefix: data.prefix, createdAt: data.createdAt } };
  }

  async function revokeKey(userId, keyId) {
    const { data = [] } = await authix.getUserData({ userId, category: KEYS, limit: MAX_KEYS * 2 });
    const record = data.find((item) => item.id === keyId);
    if (!record) return false;
    await authix.deleteUserData({ userId, dataId: keyId });
    keyOwner.forget(record.keyHash);
    return true;
  }

  /** The account behind an MCP API key, or null for an unknown key. */
  async function resolveKey(key) {
    if (!looksLikeKey(key)) return null;
    const owner = await keyOwner(hashKey(key));
    if (!owner) return null;
    const { user, plan } = await profile(owner.userId);
    return user?.isActive === false ? null : { userId: owner.userId, plan };
  }

  async function usageRecord(userId, month, category) {
    const { data = [] } = await authix.getUserData({ userId, category, limit: 1 });
    return data[0]?.month === month ? data[0] : null;
  }

  async function getUsage(userId, category = USAGE.mcp) {
    return (await usageRecord(userId, currentMonth(), category))?.count ?? 0;
  }

  /** The last six months, and each day of this month. Months from before days were counted have a total only. */
  async function usageHistory(userId, category = USAGE.mcp) {
    const { data = [] } = await authix.getUserData({ userId, category, limit: 6 });
    const days = data.find((item) => item.month === currentMonth())?.days ?? {};
    return {
      months: data.map(({ month, count }) => ({ month, count })).sort((a, b) => a.month.localeCompare(b.month)),
      days: Object.entries(days).map(([date, count]) => ({ date, count })).sort((a, b) => a.date.localeCompare(b.date)),
    };
  }

  /** Counts one use this month. Returns false, counting nothing, once the limit is reached. */
  async function useCall(userId, limit, category = USAGE.mcp) {
    const month = currentMonth();
    const today = new Date().toISOString().slice(0, 10);
    const record = await usageRecord(userId, month, category);
    const count = record?.count ?? 0;
    if (!withinLimit(count, limit)) return false;
    if (!record) {
      await authix.addUserData({ userId, dataCategory: category, data: { month, count: 1, days: { [today]: 1 } } });
      return true;
    }
    const days = { ...record.days, [today]: (record.days?.[today] ?? 0) + 1 };
    // shortcut: a lost race (409) drops one count instead of retrying, so heavy parallel
    // use can slightly undercount; move to an atomic counter if limits must be exact.
    await authix.updateUserData({ userId, dataId: record.id, data: { month, count: count + 1, days }, version: record.version }).catch((error) => {
      if (error?.status !== 409) throw error;
    });
    return true;
  }

  return { profile, listKeys, createKey, revokeKey, resolveKey, getUsage, usageHistory, useCall };
}
