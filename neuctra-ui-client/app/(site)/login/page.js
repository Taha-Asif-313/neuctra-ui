"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Input } from "@neuctra/ui";
import AuthPanel from "@/components/account/AuthPanel";
import FormError from "@/components/account/FormError";
import { api } from "@/lib/account-api";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setLoading(true);
    try {
      await api("/auth/login", { method: "POST", body: { email: form.get("email"), password: form.get("password") } });
      router.push("/dashboard");
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <AuthPanel
      title="Sign in"
      subtitle="Manage your API keys, plan and usage."
      footer={<>New to Neuctra UI? <Link href="/signup" className="font-medium text-primary underline-offset-4 hover:underline">Create an account</Link></>}
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <FormError error={error} />
        <Input id="login-email" name="email" type="email" label="Email" autoComplete="email" required />
        <Input id="login-password" name="password" type="password" label="Password" autoComplete="current-password" required />
        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-sm text-primary underline-offset-4 hover:underline">Forgot password?</Link>
        </div>
        <Button type="submit" fullWidth loading={loading} loadingText="Signing in">Sign in</Button>
      </form>
    </AuthPanel>
  );
}
