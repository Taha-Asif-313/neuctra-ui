"use client";

import { useState } from "react";

const PAGES = ["Admissions", "Accommodation", "Alumni", "Bookshop", "Bursaries", "Campus map", "Careers", "Chemistry", "Economics", "Engineering", "Exchange year", "Fees", "Graduation", "Health centre", "History", "International office", "Jobs here", "Languages", "Law", "Library", "Medicine", "Music", "Open days", "Parking", "Physics", "Postgraduate", "Research", "Scholarships", "Sports", "Term dates", "Visit us", "Wellbeing"];
const LETTERS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
const HAS = new Set(PAGES.map((page) => page[0]));

/** Every page from A to Z. Choose a letter and its pages step forward. */
export default function LetterIndexFooter() {
  const [letter, setLetter] = useState(null);
  return (
    <footer className="border-t-4 border-primary bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-4"><h2 className="font-serif text-4xl tracking-tight">Everything from A to Z</h2><button type="button" onClick={() => setLetter(null)} disabled={!letter} className="h-11 cursor-pointer rounded px-2 font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-primary disabled:invisible">Show all</button></div>
        <div role="group" aria-label="Letters" className="mt-6 grid grid-cols-7 gap-1 sm:grid-cols-[repeat(13,1fr)] lg:grid-cols-[repeat(26,1fr)]">
          {LETTERS.map((item) => <button key={item} type="button" disabled={!HAS.has(item)} aria-pressed={letter === item} onClick={() => setLetter(letter === item ? null : item)} className={`grid h-12 cursor-pointer place-items-center rounded font-serif text-xl transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-default disabled:text-muted-foreground disabled:line-through ${letter === item ? "bg-primary text-primary-foreground" : "enabled:hover:bg-foreground enabled:hover:text-background"}`}>{item}</button>)}
        </div>
        <nav aria-label="All pages" className="mt-6"><ul className="columns-2 gap-8 sm:columns-3 lg:columns-4">{PAGES.map((page) => { const lit = letter === page[0]; return <li key={page} className="break-inside-avoid"><a href={`#${page.toLowerCase().replaceAll(" ", "-")}`} className={`inline-block py-1.5 underline-offset-4 transition-[transform,padding] duration-400 ease-[cubic-bezier(.3,1,.3,1)] hover:underline focus-visible:outline-2 focus-visible:outline-primary motion-reduce:transition-none ${lit ? "translate-x-2 bg-foreground px-2 font-semibold text-background" : ""}`}>{page}</a></li>; })}</ul></nav>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-foreground pt-6"><p className="font-serif text-xl">Ashcombe University</p><p>College Road, Ashcombe</p><a href="tel:+15550190" className="py-1 underline underline-offset-4">555 0190</a></div>
      </div>
    </footer>
  );
}
