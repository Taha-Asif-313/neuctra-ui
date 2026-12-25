"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Input } from "@neuctra/ui";
import AuthPanel from "@/components/account/AuthPanel";
import FormError from "@/components/account/FormError";
import { api } from "@/lib/account-api";

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setLoading(true);
    try {
      await api("/auth/signup", {
        method: "POST",
        body: { name: form.get("name"), email: form.get("email"), password: form.get("password") },
      });
      // The account page asks for the emailed code before keys can be made.
      router.push("/dashboard");
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <AuthPanel
      title="Create your account"
      subtitle="Free to start: 300 hosted MCP tool calls a month."
      footer={<>Already have an account? <Link href="/login" className="font-medium text-primary underline-offset-4 hover:underline">Sign in</Link></>}
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <FormError error={error} />
        <Input id="signup-name" name="name" label="Name" autoComplete="name" required />
        <Input id="signup-email" name="email" type="email" label="Email" autoComplete="email" required />
        <Input id="signup-password" name="password" type="password" label="Password" helperText="At least 8 characters." autoComplete="new-password" required />
        <Button type="submit" fullWidth loading={loading} loadingText="Creating account">Create account</Button>
        <p className="text-xs leading-5 text-secondary">
          By creating an account you agree to the <Link href="/terms" className="underline underline-offset-4">terms</Link> and <Link href="/privacypolicy" className="underline underline-offset-4">privacy policy</Link>.
        </p>
      </form>
    </AuthPanel>
  );
}
