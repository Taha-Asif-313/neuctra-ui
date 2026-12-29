"use client";

import { useState } from "react";
import { Avatar, Button, IconButton, Textarea } from "@neuctra/ui";
import { Archive, ArrowLeft, Inbox, Send, Star } from "lucide-react";

const MAIL = [
  { id: 1, from: "Rana Malik", initials: "RM", subject: "Studio dates for June", time: "09:41", body: "Could we move the shoot to the 14th? The light is better in the afternoon and the team is free all day." },
  { id: 2, from: "Tom Ekberg", initials: "TE", subject: "New stand arrived", time: "08:15", body: "The repair stand is here and it fits. Two bikes at once from tomorrow." },
  { id: 3, from: "Ines Duarte", initials: "ID", subject: "Forms, second draft", time: "Mon", body: "I cut the intake form from 22 questions to 9. Please check that nothing legal went missing." },
];
const RAIL = [["Inbox", Inbox], ["Starred", Star], ["Sent", Send], ["Archive", Archive]];

export default function AppInbox() {
  const [folder, setFolder] = useState("Inbox");
  const [openId, setOpenId] = useState(null);
  const mail = MAIL.find((item) => item.id === openId) ?? MAIL[0];
  return (
    <div className="grid h-dvh grid-rows-[1fr_auto] bg-background md:grid-cols-[4rem_20rem_1fr] md:grid-rows-1">
      <nav aria-label="Folders" className="row-start-2 flex justify-around border-t border-border p-2 md:row-start-1 md:flex-col md:justify-start md:gap-2 md:border-r md:border-t-0">
        {RAIL.map(([name, Icon]) => <IconButton key={name} size="lg" variant={folder === name ? "soft" : "ghost"} aria-label={name} aria-pressed={folder === name} icon={<Icon size={18} />} onClick={() => setFolder(name)} />)}
      </nav>
      <section aria-label="Messages" className={`min-h-0 overflow-y-auto border-r border-border ${openId ? "max-md:hidden" : ""}`}>
        <h1 className="sticky top-0 border-b border-border bg-background px-5 py-4 text-lg font-semibold text-foreground">{folder}</h1>
        <ul>
          {MAIL.map((item) => (
            <li key={item.id}>
              <button type="button" aria-current={mail.id === item.id || undefined} onClick={() => setOpenId(item.id)} className="w-full border-b border-border px-5 py-4 text-left hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary md:aria-[current=true]:bg-primary/10">
                <span className="flex justify-between text-sm"><span className="font-semibold text-foreground">{item.from}</span><span className="text-secondary">{item.time}</span></span>
                <span className="mt-1 block text-sm text-foreground">{item.subject}</span>
                <span className="mt-1 block truncate text-sm text-secondary">{item.body}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <main className={`flex min-h-0 flex-col ${openId ? "" : "max-md:hidden"}`}>
        <header className="flex items-center gap-3 border-b border-border px-5 py-3.5">
          <IconButton variant="ghost" className="md:hidden" icon={<ArrowLeft size={18} />} aria-label="Back to messages" onClick={() => setOpenId(null)} />
          <h2 className="flex-1 truncate font-semibold text-foreground">{mail.subject}</h2>
          <IconButton variant="ghost" icon={<Archive size={18} />} aria-label="Archive" />
        </header>
        <article className="flex-1 overflow-y-auto p-5 sm:p-8">
          <div className="flex items-center gap-3"><Avatar fallback={mail.initials} alt="" /><div><p className="font-medium text-foreground">{mail.from}</p><p className="text-sm text-secondary">to you, {mail.time}</p></div></div>
          <p className="mt-6 max-w-prose leading-7 text-foreground">{mail.body}</p>
        </article>
        <form key={mail.id} onSubmit={(event) => { event.preventDefault(); event.currentTarget.reset(); }} className="border-t border-border p-4"><Textarea aria-label={`Reply to ${mail.from}`} placeholder={`Reply to ${mail.from.split(" ")[0]}`} minRows={2} /><Button type="submit" className="mt-3">Send reply</Button></form>
      </main>
    </div>
  );
}
