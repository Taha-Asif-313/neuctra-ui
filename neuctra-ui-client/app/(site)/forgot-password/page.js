"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, Callout, Input } from "@neuctra/ui";
import AuthPanel from "@/components/account/AuthPanel";
import FormError from "@/components/account/FormError";
import { api } from "@/lib/account-api";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState("email"); // email -> code -> done
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function run(action) {
    setError("");
    setLoading(true);
    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const sendCode = (event) => {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("email") ?? "");
    run(async () => {
      await api("/auth/forgot-password", { method: "POST", body: { email: value } });
      setEmail(value);
      setStep("code");
    });
  };

  const reset = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    run(async () => {
      await api("/auth/reset-password", { method: "POST", body: { email, otp: form.get("otp"), newPassword: form.get("newPassword") } });
      setStep("done");
    });
  };

  const backToSignIn = <Link href="/login" className="font-medium text-primary underline-offset-4 hover:underline">Back to sign in</Link>;

  if (step === "done") {
    return (
      <AuthPanel title="Password changed" footer={backToSignIn}>
        <Callout type="success" variant="soft">Your password is reset. Sign in with the new one.</Callout>
      </AuthPanel>
    );
  }

  return (
    <AuthPanel
      title="Reset your password"
      subtitle={step === "email" ? "We will email you a code." : `If an account exists for ${email}, a code is on its way.`}
      footer={backToSignIn}
    >
      {step === "email" ? (
        <form onSubmit={sendCode} className="space-y-5" noValidate>
          <FormError error={error} />
          <Input id="reset-email" name="email" type="email" label="Email" autoComplete="email" required />
          <Button type="submit" fullWidth loading={loading} loadingText="Sending">Send code</Button>
        </form>
      ) : (
        <form onSubmit={reset} className="space-y-5" noValidate>
          <FormError error={error} />
          <Input id="reset-otp" name="otp" label="Code from the email" autoComplete="one-time-code" required />
          <Input id="reset-password" name="newPassword" type="password" label="New password" helperText="At least 8 characters." autoComplete="new-password" required />
          <Button type="submit" fullWidth loading={loading} loadingText="Saving">Set new password</Button>
        </form>
      )}
    </AuthPanel>
  );
}
