"use client";

import { useState } from "react";
import { Button, Checkbox, Input } from "@neuctra/ui";

export default function WebsiteAuth() {
  const [terms, setTerms] = useState(false);
  const [done, setDone] = useState(false);
  return (
    <main className="grid min-h-dvh bg-background lg:grid-cols-2">
      <section className="relative isolate flex min-h-64 flex-col justify-between overflow-hidden p-8 text-white sm:p-12">
        <img src="/gallery/photos/living.webp" alt="" width={1200} height={800} className="absolute inset-0 -z-20 size-full object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/35 to-black/45" />
        <p className="relative font-bold">Northfold</p>
        <p className="relative max-w-md text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">Your whole studio, folded into one place.</p>
      </section>
      <section className="grid place-items-center px-5 py-12">
        <form onSubmit={(event) => { event.preventDefault(); setDone(true); }} className="w-full max-w-sm">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">Create your studio</h1>
          <p className="mt-2 text-sm text-secondary">Already have one? <a href="#sign-in" className="font-medium text-primary underline underline-offset-4">Sign in</a></p>
          <div className="mt-8 space-y-5"><Input label="Studio name" name="studio" required /><Input label="Email" name="email" type="email" required /><Input label="Password" name="password" type="password" required helperText="At least 12 characters" /><Checkbox label="I agree to the terms" checked={terms} onCheckedChange={setTerms} /></div>
          <Button type="submit" size="lg" fullWidth disabled={!terms} className="mt-8">Create studio</Button>
          <p role="status" className="mt-4 text-sm text-primary">{done && "Looks good. Connect this form to your sign-up endpoint."}</p>
        </form>
      </section>
    </main>
  );
}
