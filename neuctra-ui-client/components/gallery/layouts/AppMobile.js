"use client";

import { useState } from "react";
import { BottomNavigation, Button, Input, Progress, Rating } from "@neuctra/ui";
import { Clock, Home, Search, ShoppingBasket, User } from "lucide-react";

const RECIPES = [["Lemon rice pan", 25, 5, "/gallery/photos/stew.webp"], ["Charred corn tacos", 20, 4, "/gallery/photos/tacos.webp"], ["Miso egg noodles", 15, 5, "/gallery/photos/noodles.webp"]];
const TABS = [{ id: "home", label: "Today", icon: <Home size={20} /> }, { id: "search", label: "Search", icon: <Search size={20} /> }, { id: "list", label: "Basket", icon: <ShoppingBasket size={20} />, badge: 4 }, { id: "me", label: "You", icon: <User size={20} /> }];

export default function AppMobile() {
  const [tab, setTab] = useState("home");
  const [query, setQuery] = useState("");
  const found = RECIPES.filter(([name]) => tab !== "search" || name.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="mx-auto flex h-dvh max-w-md flex-col border-border bg-background sm:border-x">
      <main className="flex-1 overflow-y-auto px-5 pb-8 pt-8">
        {tab === "home" && (
          <>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">What is for dinner?</h1>
            <div className="mt-6 relative isolate flex min-h-64 flex-col justify-end overflow-hidden rounded-3xl p-6 text-white"><img src="/gallery/photos/stew.webp" alt="" width={1200} height={800} className="absolute inset-0 -z-20 size-full object-cover" /><div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 to-transparent" /><div><p className="flex items-center gap-2 text-sm"><Clock size={14} aria-hidden="true" /> 25 minutes</p><p className="mt-1 text-2xl font-semibold leading-tight">Lemon rice pan</p></div></div>
          </>
        )}
        {tab === "search" && <><h1 className="mb-5 text-3xl font-semibold tracking-tight text-foreground">Search</h1><Input type="search" aria-label="Search recipes" placeholder="Try “tacos”" value={query} onChange={(event) => setQuery(event.target.value)} /></>}
        {(tab === "home" || tab === "search") && (
          <ul className="mt-6 divide-y divide-border">{found.map(([name, minutes, stars, photo]) => <li key={name} className="flex items-center gap-4 py-3"><img src={photo} alt="" width={1200} height={1200} loading="lazy" className="size-16 rounded-xl object-cover" /><div className="flex-1"><h2 className="font-medium text-foreground">{name}</h2><p className="mt-1 text-sm text-secondary">{minutes} min</p></div><Rating value={stars} readOnly size="sm" label={`${name} rating`} /></li>)}</ul>
        )}
        {tab === "list" && <><h1 className="text-3xl font-semibold tracking-tight text-foreground">Basket</h1><ul className="mt-6 divide-y divide-border">{["Rice", "Lemons", "Spinach", "Bread"].map((item) => <li key={item} className="py-4 text-foreground">{item}</li>)}</ul><Button size="lg" fullWidth className="mt-6">Order for tonight</Button></>}
        {tab === "me" && <><h1 className="text-3xl font-semibold tracking-tight text-foreground">Your week</h1><p className="mt-3 text-secondary">Four of five home-cooked dinners.</p><Progress value={80} label="Dinners cooked" className="mt-6" /></>}
      </main>
      <BottomNavigation items={TABS} activeId={tab} onChange={setTab} position="static" />
    </div>
  );
}
