"use client";

import { useState } from "react";
import { Button, PinInput } from "@neuctra/ui";
import { MailCheck } from "lucide-react";
import FormError from "@/components/account/FormError";
import { api } from "@/lib/account-api";

export default function VerifyEmail({ email, onVerified }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  async function verify(value = code) {
    setError("");
    setLoading(true);
    try {
      await api("/auth/verify-email", { method: "POST", body: { otp: value } });
      onVerified();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  async function resend() {
    setError("");
    try {
      await api("/auth/verify-email/send", { method: "POST" });
      setNotice("A new code is on its way.");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section aria-labelledby="verify-heading" className="rounded-2xl border border-primary p-5">
      <div className="flex items-start gap-4">
        <span className="hidden size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground sm:flex">
          <MailCheck size={16} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1 space-y-4">
          <div>
            <h2 id="verify-heading" className="text-sm font-semibold">Verify your email</h2>
            <p className="mt-1 text-xs leading-5 text-secondary">Enter the 6-digit code we sent to {email}. It unlocks API keys and Studio.</p>
          </div>
          <FormError error={error} />
          <PinInput id="verify-code" label="Verification code" length={6} value={code} onChange={setCode} onComplete={verify} autoFocus />
          <div className="flex flex-wrap items-center gap-3">
            <Button size="xs" onClick={() => verify()} loading={loading} loadingText="Checking" disabled={code.length < 6}>Verify email</Button>
            <Button size="xs" variant="ghost" onClick={resend}>Send a new code</Button>
          </div>
          {notice && <p role="status" className="text-xs text-secondary">{notice}</p>}
        </div>
      </div>
    </section>
  );
}
