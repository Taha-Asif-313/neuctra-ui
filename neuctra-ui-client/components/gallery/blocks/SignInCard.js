"use client";

import { useState } from "react";
import { Button, Input, PinInput } from "@neuctra/ui";
import { ArrowLeft } from "lucide-react";

export default function SignInCard() {
  const [email, setEmail] = useState("");
  const [step, setStep] = useState("email");
  return (
    <section className="grid min-h-[36rem] place-items-center bg-muted px-5 py-16">
      <div className="w-full max-w-md rounded-2xl border border-border bg-background p-8 sm:p-10">
        {step === "email" ? (
          <form onSubmit={(event) => { event.preventDefault(); setStep("code"); }}>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Sign in without a password</h1>
            <p className="mt-2 text-sm leading-6 text-secondary">We email you a six-digit code.</p>
            <Input label="Work email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" wrapperClassName="mt-8" />
            <Button type="submit" size="lg" fullWidth className="mt-6">Send code</Button>
          </form>
        ) : (
          <div>
            <Button variant="ghost" size="xs" iconBefore={<ArrowLeft size={14} />} onClick={() => setStep("email")}>Change email</Button>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">{step === "done" ? "You are in" : "Check your email"}</h1>
            <p role="status" className="mt-2 text-sm leading-6 text-secondary">{step === "done" ? "This demo accepts any code. Verify it on your server." : `Enter the code sent to ${email}.`}</p>
            <PinInput label="Six-digit code" length={6} onComplete={() => setStep("done")} className="mt-8" />
          </div>
        )}
      </div>
    </section>
  );
}
