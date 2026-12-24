"use client";

import Link from "next/link";
import { BookOpen, Mail, MessageCircleQuestion, Minus, Plus } from "lucide-react";
import { Accordion } from "@neuctra/ui";
import SectionHeading from "@/components/landing/SectionHeading";

export default function HomeFaq({ faqs }) {
  return (
    <section
      aria-labelledby="home-faq-heading"
      className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:gap-16 lg:px-8"
    >
      <div className="lg:sticky lg:top-28 lg:self-start">
        <SectionHeading
          id="home-faq-heading"
          center={false}
          eyebrow="FAQ"
          title="Questions, answered"
          text="Setup, theming, the MCP agent and the effects layer."
        />
        <div className="mt-8 rounded-2xl border border-border bg-card p-5">
          <span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
            <MessageCircleQuestion size={18} aria-hidden="true" />
          </span>
          <p className="mt-4 font-semibold text-foreground">Still stuck?</p>
          <p className="mt-1 text-sm leading-6 text-secondary">
            The docs cover every component, or send us a message.
          </p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
            <Link href="/docs" className="inline-flex min-h-11 items-center gap-1.5 text-primary hover:underline">
              <BookOpen size={15} aria-hidden="true" /> Read the docs
            </Link>
            <Link href="/contact" className="inline-flex min-h-11 items-center gap-1.5 text-primary hover:underline">
              <Mail size={15} aria-hidden="true" /> Contact
            </Link>
          </div>
        </div>
      </div>

      <Accordion
        allowMultiple
        defaultOpen={[0]}
        className="min-w-0 space-y-3"
        itemClassName="overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary/40"
        headerClassName="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
        titleClassName="text-sm font-semibold leading-6 text-foreground sm:text-base"
        iconClassName="shrink-0 text-primary"
        contentClassName="px-5 pb-5 text-sm leading-7 text-secondary"
        iconOpen={<Minus size={18} aria-hidden="true" />}
        iconClose={<Plus size={18} aria-hidden="true" />}
        items={faqs.map((faq) => ({ title: faq.question, content: faq.answer }))}
      />
    </section>
  );
}
