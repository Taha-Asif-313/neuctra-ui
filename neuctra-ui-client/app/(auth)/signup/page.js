"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, User } from "lucide-react";
import { Button, Input } from "@neuctra/ui";
import AuthScreen from "@/components/auth/AuthScreen";
import SocialButtons from "@/components/auth/SocialButtons";
import PasswordMeter from "@/components/auth/PasswordMeter";
import { useOAuthError } from "@/components/auth/useOAuthError";
import FormError from "@/components/account/FormError";
import { api } from "@/lib/account-api";

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = useOAuthError();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  // Typed name and password drive the live preview and the strength meter.
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");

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
      setDone(true);
      // The dashboard asks for the emailed code before keys can be made.
      setTimeout(() => router.push("/dashboard"), 900);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <AuthScreen
      mode="signup"
      title="Build your first site today"
      subtitle="Free to start: 300 hosted MCP tool calls a month."
      name={name}
      celebrate={done}
    >
      <SocialButtons dividerLabel="or sign up with email" />
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <FormError error={error} />
        <Input size="sm" id="signup-name" name="name" label="Name" placeholder="Ada Lovelace" prefixIcon={User} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />
        <Input size="sm" id="signup-email" name="email" type="email" label="Email" placeholder="you@company.com" prefixIcon={Mail} autoComplete="email" required />
        <div>
          <Input size="sm" id="signup-password" name="password" type="password" label="Password" placeholder="At least 8 characters" prefixIcon={Lock} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <PasswordMeter value={password} />
        </div>
        <Button type="submit" fullWidth size="sm" loading={loading} loadingText={done ? "Account created" : "Creating account"}>Create account</Button>
        <p className="text-center text-xs leading-5 text-muted-foreground">
          By continuing you agree to the <Link href="/terms" className="underline underline-offset-4 hover:text-foreground">terms</Link> and <Link href="/privacypolicy" className="underline underline-offset-4 hover:text-foreground">privacy policy</Link>.
        </p>
      </form>
    </AuthScreen>
  );
}
