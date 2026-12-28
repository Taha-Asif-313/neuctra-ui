// One chat-completions client for Studio: the server's free Groq key, or a key the
// user brings (sent with each request, never stored). Every provider here speaks the
// OpenAI chat-completions format. Only these hosts are called: a user picks a
// provider, never a URL, so a request can't point the server anywhere else.

export const PROVIDERS = {
  groq: { label: "Groq", baseUrl: "https://api.groq.com/openai/v1", json: true, maxTokensParam: "max_completion_tokens" },
  openai: { label: "OpenAI", baseUrl: "https://api.openai.com/v1", json: true, maxTokensParam: "max_completion_tokens" },
  anthropic: { label: "Anthropic", baseUrl: "https://api.anthropic.com/v1", json: false, maxTokensParam: "max_tokens" },
  openrouter: { label: "OpenRouter", baseUrl: "https://openrouter.ai/api/v1", json: true, maxTokensParam: "max_tokens" },
  gemini: { label: "Google Gemini", baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai", json: true, maxTokensParam: "max_tokens" },
};

export class StudioError extends Error {
  constructor(status, message, code, extra) {
    super(message);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

/** The user's own key from a request body, validated; null when they did not send one. */
export function readUserAI(raw) {
  if (!raw || typeof raw !== "object") return null;
  const { provider, model, apiKey } = raw;
  if (!PROVIDERS[provider]) throw new StudioError(400, "Unknown AI provider.");
  if (typeof model !== "string" || !/^[\w.:/@-]{1,100}$/.test(model)) throw new StudioError(400, "Enter a valid model name in Settings.");
  if (typeof apiKey !== "string" || apiKey.length < 8 || apiKey.length > 300 || /\s/.test(apiKey)) throw new StudioError(400, "Enter a valid API key in Settings.");
  return { provider, model, apiKey };
}

// Rough count used before a call: ~4 characters per token.
export const estimateTokens = (messages) => Math.ceil(messages.reduce((sum, m) => sum + m.content.length, 0) / 4);

/**
 * Tokens-per-minute budget for the shared free key, so Studio stays under Groq's
 * account limit. Returns how many seconds a call must wait, or 0 to go now.
 * shortcut: in-memory, so each server instance counts alone; move to a shared store (Redis) if Studio runs on several instances.
 */
export function createBudget(limit, now = Date.now) {
  const log = []; // { at, tokens }
  const prune = () => {
    while (log.length && now() - log[0].at >= 60_000) log.shift();
  };
  return {
    limit,
    waitFor(tokens) {
      prune();
      let used = log.reduce((sum, item) => sum + item.tokens, 0);
      // A call bigger than the whole budget still runs once the minute is empty.
      if (used + tokens <= limit || !log.length) return 0;
      for (const item of log) {
        used -= item.tokens;
        if (used + tokens <= limit) return Math.max(1, Math.ceil((item.at + 60_000 - now()) / 1000));
      }
      return Math.max(1, Math.ceil((log.at(-1).at + 60_000 - now()) / 1000));
    },
    /** Reserves tokens now; set the returned entry's `tokens` to the real count once known. */
    record(tokens) {
      const entry = { at: now(), tokens };
      log.push(entry);
      return entry;
    },
  };
}

/** Strips code fences and reads the first JSON object in a reply. */
export function parseJson(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end < start) throw new StudioError(502, "The AI returned an unreadable answer. Try again.");
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    throw new StudioError(502, "The AI returned an unreadable answer. Try again.");
  }
}

/**
 * chat(messages, { json, maxTokens, user, reasoning, whole }) → reply text. `whole` refuses a reply
 * that was cut off at maxTokens (code AI_CUT). `reasoning` is gpt-oss's
 * effort (low | medium | high); its thinking tokens count against maxTokens and the budget.
 * Without `user` it uses the server's Groq key under the shared budget; a 429 carries
 * `extra.retryAfter` (seconds) so the client can wait and call again.
 */
export function createChat({ apiKey, model, tokensPerMinute = 8000, fetchImpl = fetch, now = Date.now } = {}) {
  const budget = createBudget(tokensPerMinute, now);

  async function chat(messages, { json = false, maxTokens = 2000, user = null, reasoning = "low", whole = false } = {}) {
    const target = user ?? (apiKey ? { provider: "groq", model, apiKey } : null);
    if (!target) throw new StudioError(503, "Studio is not configured on this server yet. Add your own AI key in Settings to use it.", "STUDIO_OFF");
    const provider = PROVIDERS[target.provider];
    const shared = !user;
    // The free key keeps each call inside the per-minute budget, input included.
    const outputCap = shared ? Math.max(600, Math.min(maxTokens, tokensPerMinute - estimateTokens(messages))) : maxTokens;
    // Answers use well under half their cap, so half is reserved; the real count replaces it once known.
    const planned = estimateTokens(messages) + Math.ceil(outputCap / 2);
    let reserved = null;
    if (shared) {
      const wait = budget.waitFor(planned);
      if (wait) throw new StudioError(429, `Studio is pacing the free AI. Continuing in ${wait}s.`, "AI_WAIT", { retryAfter: wait });
      reserved = budget.record(planned);
    }

    const body = { model: target.model, messages, temperature: 0.6, [provider.maxTokensParam]: outputCap };
    if (json && provider.json) body.response_format = { type: "json_object" };
    if (target.provider === "groq" && /gpt-oss/.test(target.model)) body.reasoning_effort = reasoning;

    let res;
    try {
      res = await fetchImpl(`${provider.baseUrl}/chat/completions`, {
        method: "POST",
        headers: { authorization: `Bearer ${target.apiKey}`, "content-type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(90_000),
      });
    } catch {
      throw new StudioError(502, `Could not reach ${provider.label}. Try again in a moment.`);
    }
    if (res.status === 429) {
      if (reserved) reserved.tokens = 0; // refused, so nothing was used
      const retryAfter = Math.min(120, Math.max(5, Math.ceil(Number(res.headers.get("retry-after")) || 20)));
      throw new StudioError(429, `${provider.label} is rate limiting. Continuing in ${retryAfter}s.`, "AI_WAIT", { retryAfter });
    }
    if (res.status === 401 || res.status === 403) {
      throw new StudioError(400, user ? `${provider.label} refused your API key. Check it in Settings.` : "The AI service refused the server key.", user ? "BAD_USER_KEY" : undefined);
    }
    if (!res.ok) {
      // Never log a request body: it can hold the user's key in headers only, but the reply text is safe to trim.
      console.error("AI error", target.provider, res.status, (await res.text().catch(() => "")).slice(0, 300));
      throw new StudioError(502, user && res.status === 404 ? `${provider.label} does not know the model "${target.model}". Check it in Settings.` : "The AI service failed. Try again in a moment.");
    }
    const data = await res.json();
    // Most replies are shorter than the cap: give the unused tokens back to the minute.
    if (reserved && data.usage?.total_tokens) reserved.tokens = data.usage.total_tokens;
    if (whole && data.choices?.[0]?.finish_reason === "length") throw new StudioError(502, "The AI ran out of room for this section. Try again.", "AI_CUT");
    return data.choices?.[0]?.message?.content ?? "";
  }

  return { chat, budget };
}
