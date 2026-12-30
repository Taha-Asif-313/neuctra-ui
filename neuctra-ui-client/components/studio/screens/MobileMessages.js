"use client";

import { useState } from "react";
import { Avatar, IconButton, Input } from "@neuctra/ui";
import { ArrowLeft, Phone, SendHorizontal } from "lucide-react";

const START = [
  { text: "Morning! Is the sofa still for sale?", time: "09:12" },
  { mine: true, text: "Hi Theo, yes it is. No marks, and the legs come off for the stairs.", time: "09:15" },
  { mine: true, photo: "/gallery/photos/sofa.webp", text: "Took this today", time: "09:16" },
  { text: "Lovely. I can come on Saturday with a van. Is 11 too early?", time: "09:20" },
];
const QUICK = ["11 is fine", "Could you do 2?", "Here is the address"];

export default function MobileMessages() {
  const [messages, setMessages] = useState(START);
  const [text, setText] = useState("");
  const send = (value) => {
    if (!value.trim()) return;
    setMessages((now) => [...now, { mine: true, text: value.trim(), time: "Now" }]);
    setText("");
  };
  return (
    <div className="mx-auto flex h-dvh min-h-96 w-full max-w-xl flex-col bg-background text-foreground">
      <header className="flex items-center gap-2 border-b border-border px-2 py-3">
        <IconButton variant="ghost" size="lg" aria-label="Back to messages" icon={<ArrowLeft size={21} aria-hidden="true" />} />
        <Avatar src="/gallery/photos/person-4.webp" alt="" size="md" />
        <div className="ml-1 min-w-0 flex-1"><h1 className="font-semibold leading-tight">Theo Lindqvist</h1><p className="text-sm text-secondary">Usually replies in an hour</p></div>
        <IconButton variant="ghost" size="lg" aria-label="Call Theo" icon={<Phone size={20} aria-hidden="true" />} />
      </header>
      {/* Reversed, so it opens and stays at the newest message. */}
      <div className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto">
      <ol aria-label="Messages" aria-live="polite" className="flex flex-1 flex-col gap-3 px-4 py-5">
        <li className="text-center text-sm text-secondary">Thursday</li>
        {messages.map((item, index) => (
          <li key={index} className={`max-w-[80%] ${item.mine ? "self-end" : "self-start"}`}>
            <div className={`overflow-hidden rounded-2xl ${item.mine ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm bg-muted"}`}>
              {item.photo && <img src={item.photo} alt="Green velvet sofa against a pale wall" className="aspect-[4/3] w-full object-cover" />}
              <p className="px-4 py-2.5 leading-6">{item.text}</p>
            </div>
            <p className={`mt-1 text-xs text-secondary ${item.mine ? "text-right" : ""}`}>{item.time}</p>
          </li>
        ))}
      </ol>
      </div>
      <div role="group" aria-label="Quick replies" className="flex gap-2 overflow-x-auto px-4 pb-3 [scrollbar-width:none]">
        {QUICK.map((item) => <button key={item} type="button" onClick={() => send(item)} className="min-h-10 shrink-0 rounded-full border border-primary px-4 text-sm font-medium text-primary hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary">{item}</button>)}
      </div>
      <form onSubmit={(event) => { event.preventDefault(); send(text); }} className="flex items-center gap-2 border-t border-border px-4 py-3">
        <div className="min-w-0 flex-1"><Input label="Message" wrapperClassName="space-y-0!" labelClassName="sr-only" placeholder="Message Theo" value={text} onChange={(event) => setText(event.target.value)} /></div>
        <IconButton type="submit" size="lg" aria-label="Send" disabled={!text.trim()} icon={<SendHorizontal size={19} className="text-primary-foreground" aria-hidden="true" />} />
      </form>
    </div>
  );
}
