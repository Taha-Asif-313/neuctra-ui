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
    <section aria-labelledby="verify-heading" className="rounded-2xl border border-primary/30 bg-primary/5 p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <span className="hidden size-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary sm:flex">
          <MailCheck size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1 space-y-5">
          <div>
            <h2 id="verify-heading" className="text-xl font-semibold tracking-tight">Verify your email</h2>
            <p className="mt-1 text-sm leading-6 text-secondary">Enter the 6-digit code we sent to {email}. It unlocks API keys and Studio.</p>
          </div>
          <FormError error={error} />
          <PinInput id="verify-code" label="Verification code" length={6} value={code} onChange={setCode} onComplete={verify} autoFocus />
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => verify()} loading={loading} loadingText="Checking" disabled={code.length < 6}>Verify email</Button>
            <Button variant="ghost" onClick={resend}>Send a new code</Button>
          </div>
          {notice && <p role="status" className="text-sm text-secondary">{notice}</p>}
        </div>
      </div>
    </section>
  );
}
