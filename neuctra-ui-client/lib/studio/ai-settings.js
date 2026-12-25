// The user's own AI key for Studio. It stays in this browser (localStorage) and is
// sent with each Studio request, which uses it for that call only and never stores it.
// Keep the providers in sync with neuctra-ui-server/src/ai-client.js (PROVIDERS).

const KEY = "neuctra-studio-ai";

export const PROVIDERS = [
  { value: "groq", label: "Groq", model: "openai/gpt-oss-120b", keyHint: "gsk_…", keysUrl: "https://console.groq.com/keys" },
  { value: "anthropic", label: "Anthropic (Claude)", model: "claude-sonnet-5-5", keyHint: "sk-ant-…", keysUrl: "https://console.anthropic.com/settings/keys" },
  { value: "openai", label: "OpenAI", model: "gpt-5-mini", keyHint: "sk-…", keysUrl: "https://platform.openai.com/api-keys" },
  { value: "openrouter", label: "OpenRouter", model: "anthropic/claude-sonnet-5-5", keyHint: "sk-or-…", keysUrl: "https://openrouter.ai/keys" },
  { value: "gemini", label: "Google Gemini", model: "gemini-2.5-flash", keyHint: "AIza…", keysUrl: "https://aistudio.google.com/apikey" },
];

/** { provider, model, apiKey } or null when the user has not added a key. */
export function readAISettings() {
  if (typeof window === "undefined") return null;
  try {
    const value = JSON.parse(window.localStorage.getItem(KEY) || "null");
    return value?.provider && value.model && value.apiKey ? value : null;
  } catch {
    return null;
  }
}

export function saveAISettings(value) {
  if (value) window.localStorage.setItem(KEY, JSON.stringify(value));
  else window.localStorage.removeItem(KEY);
}
