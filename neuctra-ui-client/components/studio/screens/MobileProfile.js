"use client";

import { useState } from "react";
import { Button, IconButton } from "@neuctra/ui";
import { Bookmark, Grid3x3, MapPin, Share2 } from "lucide-react";

const POSTS = [
  ["/gallery/photos/pottery.webp", "Three dark bottles with dried poppies"],
  ["/gallery/photos/ceramics.webp", "Four cream cups"],
  ["/gallery/photos/clay-bowl.webp", "Throwing a bowl"],
  ["/gallery/photos/vases.webp", "Plates and bowls on a slatted table"],
  ["/gallery/photos/studio-hands.webp", "Trimming at the bench"],
  ["/gallery/photos/mug.webp", "A plain white mug"],
];
const SAVED = [
  ["/gallery/photos/home-loft.webp", "A loft with timber beams"],
  ["/gallery/photos/plant.webp", "A small aloe in a green pot"],
  ["/gallery/photos/letterpress.webp", "A letterpress corner"],
  ["/gallery/photos/calm-field.webp", "Wild flowers in low sun"],
  ["/gallery/photos/map-old.webp", "A brass compass by a window"],
  ["/gallery/photos/sofa.webp", "A green velvet sofa"],
];

export default function MobileProfile() {
  const [following, setFollowing] = useState(false);
  const [tab, setTab] = useState("posts");
  const photos = tab === "posts" ? POSTS : SAVED;
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col bg-background text-foreground">
      <div className="flex items-start gap-5 px-5 pt-7">
        <img src="/gallery/photos/person-3.webp" alt="Portrait of Maya Orr" className="size-24 rounded-3xl object-cover" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between"><h1 className="text-2xl font-semibold leading-tight tracking-tight">Maya Orr</h1><IconButton variant="ghost" size="md" aria-label="Share profile" className="-mr-2 -mt-1" icon={<Share2 size={19} aria-hidden="true" />} /></div>
          <p className="mt-1 flex items-center gap-1 text-sm text-secondary"><MapPin size={14} aria-hidden="true" />Falmouth</p>
        </div>
      </div>
      <p className="px-5 pt-4 leading-6">Stoneware from a shed by the sea. New work on the first Sunday of the month.</p>
      <dl className="mt-5 flex gap-8 px-5">
        {[["posts", 128], ["followers", following ? 2417 : 2416], ["following", 301]].map(([name, value]) => <div key={name} className="flex flex-col-reverse"><dt className="text-sm text-secondary">{name}</dt><dd className="text-xl font-semibold tabular-nums">{value.toLocaleString("en-US")}</dd></div>)}
      </dl>
      <div className="mt-5 grid grid-cols-2 gap-2 px-5">
        <Button size="md" variant={following ? "outline" : "default"} aria-pressed={following} onClick={() => setFollowing(!following)}>{following ? "Following" : "Follow"}</Button>
        <Button size="md" variant="outline">Message</Button>
      </div>
      <div role="group" aria-label="Photos" className="mt-6 grid grid-cols-2 border-b border-border">
        {[["posts", "Posts", Grid3x3], ["saved", "Saved", Bookmark]].map(([id, name, Icon]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className="-mb-px flex min-h-12 items-center justify-center gap-2 border-b-2 border-transparent text-sm font-medium text-secondary aria-pressed:border-primary aria-pressed:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"><Icon size={17} aria-hidden="true" />{name}</button>)}
      </div>
      <ul className="grid flex-1 auto-rows-[7.5rem] grid-cols-3 gap-0.5 pt-0.5">
        {photos.map(([src, alt], index) => <li key={src} className={index === 0 ? "col-span-2 row-span-2" : ""}><img src={src} alt={alt} className="size-full object-cover" /></li>)}
      </ul>
    </div>
  );
}
