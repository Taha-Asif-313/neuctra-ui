"use client";

import { useState, useSyncExternalStore } from "react";
import { OAUTH_ERRORS } from "./SocialButtons";

const noop = () => () => {};
const readCode = () => new URLSearchParams(window.location.search).get("error");

/**
 * The form's error message. It starts as the message for /login?error=… (set by the
 * server's OAuth callback); setting it (e.g. "" on submit) replaces that.
 */
export function useOAuthError() {
  const code = useSyncExternalStore(noop, readCode, () => null);
  const [message, setMessage] = useState(null);
  const fromUrl = code ? OAUTH_ERRORS[code] ?? OAUTH_ERRORS.failed : "";
  return [message ?? fromUrl, setMessage];
}
