"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail } from "lucide-react";
import { Button, Input } from "@neuctra/ui";
import AuthScreen from "@/components/auth/AuthScreen";
import SocialButtons from "@/components/auth/SocialButtons";
import { useOAuthError } from "@/components/auth/useOAuthError";
import FormError from "@/components/account/FormError";
import { api } from "@/lib/account-api";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useOAuthError();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setLoading(true);
    try {
      await api("/auth/login", { method: "POST", body: { email: form.get("email"), password: form.get("password") } });
      setDone(true);
      // A short beat for the success moment, then the dashboard.
      setTimeout(() => router.push("/dashboard"), 700);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <AuthScreen
      mode="login"
      title="Welcome back"
      subtitle="Sign in to manage your API keys, plan and Studio sites."
      celebrate={done}
    >
      <SocialButtons />
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <FormError error={error} />
        <Input size="sm" id="login-email" name="email" type="email" label="Email" placeholder="you@company.com" prefixIcon={Mail} autoComplete="email" required />
        <div>
          <Input size="sm" id="login-password" name="password" type="password" label="Password" placeholder="Your password" prefixIcon={Lock} autoComplete="current-password" required />
          <div className="mt-1.5 flex justify-end">
            <Link href="/forgot-password" className="text-xs font-medium text-primary underline-offset-4 hover:underline">Forgot password?</Link>
          </div>
        </div>
        <Button type="submit" fullWidth size="sm" loading={loading} loadingText={done ? "Signed in" : "Signing in"}>Sign in</Button>
      </form>
    </AuthScreen>
  );
}
