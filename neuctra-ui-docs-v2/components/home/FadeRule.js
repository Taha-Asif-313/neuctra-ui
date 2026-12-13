"use client";

/** A divider that fades out at both ends instead of a hard full-width line. */
export default function FadeRule({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-border to-transparent ${className}`}
    />
  );
}
