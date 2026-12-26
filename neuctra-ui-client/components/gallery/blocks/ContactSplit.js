"use client";

import { useState } from "react";
import { Button, Callout, Input, Textarea, ToggleGroup } from "@neuctra/ui";
import { Mail, MapPin, Phone } from "lucide-react";

export default function ContactSplit() {
  const [topic, setTopic] = useState("project");
  const [sent, setSent] = useState(false);
  return (
    <section className="mx-auto grid max-w-6xl gap-14 px-5 py-20 lg:grid-cols-[1fr_1.2fr] lg:py-28">
      <div className="flex flex-col justify-between gap-12">
        <div>
          <h2 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">Tell us what is stuck</h2>
          <p className="mt-5 max-w-sm leading-7 text-secondary">A person reads every message. You get an answer within one working day.</p>
        </div>
        <img src="/gallery/photos/office.webp" alt="Our office: a long, bright hall with a kitchen at the end" width={1200} height={800} loading="lazy" className="aspect-[16/9] w-full rounded-2xl object-cover" />
        <address className="space-y-4 not-italic text-foreground">
          <a href="mailto:hello@example.com" className="flex items-center gap-3 hover:text-primary"><Mail size={18} aria-hidden="true" className="text-primary" /> hello@example.com</a>
          <a href="tel:+15550100" className="flex items-center gap-3 hover:text-primary"><Phone size={18} aria-hidden="true" className="text-primary" /> +1 555 0100</a>
          <p className="flex items-center gap-3"><MapPin size={18} aria-hidden="true" className="text-primary" /> 12 Canal Street, by appointment</p>
        </address>
      </div>
      <form onSubmit={(event) => { event.preventDefault(); setSent(true); }} className="space-y-5 rounded-2xl border border-border bg-card p-6 sm:p-8">
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-foreground">It is about</legend>
          <ToggleGroup fullWidth value={topic} onChange={(value) => value && setTopic(value)} options={[{ value: "project", label: "A project" }, { value: "job", label: "A job" }, { value: "press", label: "Press" }]} />
        </fieldset>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Name" name="name" required />
          <Input label="Email" name="email" type="email" required />
        </div>
        <Textarea label={topic === "job" ? "What would you like to do here?" : "What is going on?"} name="message" minRows={4} required />
        {sent && <Callout type="success" title="Message sent">This demo does not send anything. Connect the form to your own endpoint.</Callout>}
        <Button type="submit" size="lg" fullWidth>Send message</Button>
      </form>
    </section>
  );
}
