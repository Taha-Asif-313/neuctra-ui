"use client";

import { useState } from "react";
import { MapPin, Phone } from "lucide-react";

const BRANCHES = [
  { city: "Harwick", street: "14 Tanner Street", hours: "Tuesday to Saturday, 9 to 19", phone: "555 0171", photo: "counter" },
  { city: "Lowfield", street: "2 Station Arches", hours: "Monday to Friday, 8 to 18", phone: "555 0172", photo: "shop-till" },
  { city: "Port Elin", street: "Quay 7, first floor", hours: "Every day, 10 to 17", phone: "555 0173", photo: "text-owner" },
];
const LINKS = [["Alterations", "#alterations"], ["Made to measure", "#measure"], ["Repairs", "#repairs"], ["Prices", "#prices"], ["Guarantee", "#guarantee"]];

/** Several shops, one footer: choose a town and the photo, address and phone number follow. */
export default function BranchesFooter() {
  const [on, setOn] = useState(0);
  const branch = BRANCHES[on];
  return (
    <footer className="bg-foreground text-background">
      <div className="grid lg:grid-cols-2">
        <div className="relative h-72 overflow-hidden sm:h-96 lg:h-auto lg:min-h-[34rem]">{BRANCHES.map(({ city, photo }, index) => <img key={city} src={`/gallery/photos/${photo}.webp`} alt={index === on ? `The shop in ${city}` : ""} aria-hidden={index !== on} width={1200} height={900} loading="lazy" style={{ clipPath: index === on ? "inset(0)" : index < on ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)" }} className="absolute inset-0 size-full object-cover transition-[clip-path] duration-700 ease-[cubic-bezier(.7,0,.15,1)] motion-reduce:transition-none" />)}</div>
        <div className="flex flex-col justify-between gap-8 px-4 py-8 sm:p-10 lg:max-w-2xl">
          <div role="group" aria-label="Choose a shop">{BRANCHES.map(({ city }, index) => <button key={city} type="button" aria-pressed={index === on} onClick={() => setOn(index)} className="group flex w-full cursor-pointer items-center gap-4 py-1 text-left text-5xl font-semibold tracking-[-0.04em] focus-visible:outline-2 focus-visible:outline-background sm:text-6xl"><span aria-hidden="true" className={`h-1.5 bg-primary transition-[width] duration-500 ease-[cubic-bezier(.3,1,.3,1)] motion-reduce:transition-none ${index === on ? "w-12" : "w-0 group-hover:w-5"}`} />{city}</button>)}</div>
          <address aria-live="polite" className="grid gap-2 text-lg not-italic"><span className="flex gap-3"><MapPin size={20} aria-hidden="true" className="mt-1 shrink-0" />{branch.street}</span><a href={`tel:+1${branch.phone.replace(" ", "")}`} className="flex gap-3 py-1 underline underline-offset-4"><Phone size={20} aria-hidden="true" className="mt-1 shrink-0" />{branch.phone}</a><span>{branch.hours}</span></address>
          <div className="border-t border-background/40 pt-4"><nav aria-label="Footer"><ul className="flex flex-wrap gap-x-6">{LINKS.map(([label, href]) => <li key={href}><a href={href} className="inline-block py-2 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-background">{label}</a></li>)}</ul></nav><p className="mt-2 font-semibold">Hem & Button, tailors</p></div>
        </div>
      </div>
    </footer>
  );
}
