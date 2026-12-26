"use client";

import { useState } from "react";
import { ChatMessage, IconButton, Sidebar, Button } from "@neuctra/ui";
import { ArrowUp, Plus } from "lucide-react";

const HISTORY = [{ title: "Recent", items: [{ id: "trip", label: "Three days in Porto" }, { id: "menu", label: "Dinner for eight" }, { id: "lease", label: "Explain my lease" }] }];
const START = [
  { id: 1, role: "user", text: "Plan three slow days in Porto. We like food and hate queues." },
  { id: 2, role: "assistant", text: "Day one: walk Ribeira before nine, then lunch at Mercado do Bolhão. Day two: the tram to Foz and a long swim. Day three: port cellars, booked for 11:00 so you miss the groups." },
];
const IDEAS = ["Make day two cheaper", "Add a rainy-day plan", "Where should we stay?"];

export default function AppChat() {
  const [messages, setMessages] = useState(START);
  const [draft, setDraft] = useState("");
  const [chat, setChat] = useState("trip");
  const send = (text) => {
    if (!text.trim()) return;
    setMessages((list) => [...list, { id: list.length + 1, role: "user", text }, { id: list.length + 2, role: "assistant", text: "This is a layout demo, so there is no model here. Connect your own and stream the reply into this message." }]);
    setDraft("");
  };
  return (
    <div className="grid h-dvh bg-background md:grid-cols-[17rem_1fr]">
      <Sidebar sections={HISTORY} activeId={chat} onSelect={setChat} ariaLabel="Chats" header={<Button fullWidth iconBefore={<Plus size={16} />} onClick={() => setMessages([])}>New chat</Button>} className="hidden w-full md:flex" />
      <main className="flex min-h-0 min-w-0 flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto" tabIndex={0} role="region" aria-label="Conversation">
          <div className="mx-auto max-w-3xl space-y-6 px-5 py-10">
            <h1 className={messages.length ? "sr-only" : "py-24 text-center text-3xl font-semibold tracking-tight text-foreground"}>{messages.length ? "Three days in Porto" : "Where shall we start?"}</h1>
            {messages.map((message) => <ChatMessage key={message.id} role={message.role} author={message.role === "user" ? "You" : "Guide"}>{message.text}</ChatMessage>)}
          </div>
        </div>
        <div className="mx-auto w-full max-w-3xl px-5 pb-5">
          <div className="flex gap-2 overflow-x-auto pb-3">{IDEAS.map((idea) => <Button key={idea} size="xs" variant="outline" className="shrink-0" onClick={() => send(idea)}>{idea}</Button>)}</div>
          <form onSubmit={(event) => { event.preventDefault(); send(draft); }} className="flex items-center gap-2 rounded-2xl border border-border bg-card p-2 pl-5 focus-within:border-primary">
            <input aria-label="Message" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ask anything" className="min-w-0 flex-1 bg-transparent py-2 text-foreground outline-none placeholder:text-muted-foreground" />
            <IconButton type="submit" icon={<ArrowUp size={18} />} aria-label="Send" />
          </form>
        </div>
      </main>
    </div>
  );
}
