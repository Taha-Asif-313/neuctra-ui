"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound, Lock, Mail } from "lucide-react";
import { Button, Callout, Input } from "@neuctra/ui";
import AuthScreen from "@/components/auth/AuthScreen";
import PasswordMeter from "@/components/auth/PasswordMeter";
import FormError from "@/components/account/FormError";
import { api } from "@/lib/account-api";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState("email"); // email -> code -> done
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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

  const copy = {
    email: ["Reset your password", "Enter your email and we'll send you a code."],
    code: ["Check your inbox", `If an account exists for ${email}, a code is on its way.`],
    done: ["Password changed", "You're all set. Sign in with your new password."],
  }[step];

  return (
    <AuthScreen mode="reset" title={copy[0]} subtitle={copy[1]} footer={backToSignIn} celebrate={step === "done"}>
      {step === "done" ? (
        <div className="space-y-3">
          <Callout type="success" variant="soft">Your password is reset.</Callout>
          <Button fullWidth size="sm" onClick={() => router.push("/login")}>Sign in</Button>
        </div>
      ) : step === "email" ? (
        <form onSubmit={sendCode} className="space-y-3" noValidate>
          <FormError error={error} />
          <Input size="sm" id="reset-email" name="email" type="email" label="Email" placeholder="you@company.com" prefixIcon={Mail} autoComplete="email" required />
          <Button type="submit" fullWidth size="sm" loading={loading} loadingText="Sending">Send code</Button>
        </form>
      ) : (
        <form onSubmit={reset} className="space-y-3" noValidate>
          <FormError error={error} />
          <Input size="sm" id="reset-otp" name="otp" label="Code from the email" placeholder="6-digit code" prefixIcon={KeyRound} inputMode="numeric" autoComplete="one-time-code" required />
          <div>
            <Input size="sm" id="reset-password" name="newPassword" type="password" label="New password" placeholder="At least 8 characters" prefixIcon={Lock} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <PasswordMeter value={password} />
          </div>
          <Button type="submit" fullWidth size="sm" loading={loading} loadingText="Saving">Set new password</Button>
        </form>
      )}
    </AuthScreen>
  );
}
