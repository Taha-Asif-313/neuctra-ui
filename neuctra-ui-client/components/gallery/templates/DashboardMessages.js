"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { IconButton, Input } from "@neuctra/ui";
import { ArrowLeft, SendHorizontal } from "lucide-react";
import { Face, focusRing, press } from "./dashboardKit";

const LOOK = { them: "rounded-bl-lg bg-muted text-foreground", bot: "rounded-br-lg bg-foreground text-background", me: "rounded-br-lg bg-primary text-primary-foreground" };
const CSS = `
.typing-dot { animation: typing 1s ease-in-out infinite; }
@keyframes typing { 50% { transform: translateY(-5px); } }
@media (prefers-reduced-motion: reduce) { .typing-dot { animation: none; } }`;

/** The state behind a chat. Keep it in the page and it survives a change of screen.
 * threads: { who, photo, wants, messages: [["them" | "bot" | "me", text]], reply } */
export function useChat(threads) {
  const [open, setOpen] = useState(0);
  const [reading, setReading] = useState(false);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState([]);
  const [sent, setSent] = useState({});
  const add = (index, message) => setSent((all) => ({ ...all, [index]: [...(all[index] ?? []), message] }));
  const pick = (index) => {
    setOpen(index);
    setReading(true);
    setDraft("");
  };
  const send = (event) => {
    event.preventDefault();
    if (!draft.trim()) return;
    const index = open;
    add(index, ["me", draft.trim()]);
    setDraft("");
    if (sent[index]) return;
    // A sample answer. Connect your own chat here.
    setTyping((list) => [...list, index]);
    setTimeout(() => {
      setTyping((list) => list.filter((item) => item !== index));
      add(index, ["them", threads[index].reply]);
    }, 1900);
  };
  return { threads, open, pick, reading, close: () => setReading(false), draft, setDraft, send, busy: typing.includes(open), messages: [...threads[open].messages, ...(sent[open] ?? [])] };
}

export function ChatList({ chat: { threads, open, pick, reading }, look = "bg-card" }) {
  return (
    <ul className={`space-y-3 ${reading ? "max-lg:hidden" : ""}`}>
      {threads.map(({ who, photo, wants }, index) => (
        <li key={who}>
          <button type="button" aria-pressed={open === index} onClick={() => pick(index)} className={`relative isolate flex w-full cursor-pointer items-center gap-4 rounded-[1.75rem] ${look} p-4 text-left text-foreground transition-colors duration-300 ${press} ${focusRing} ${open === index ? "lg:text-primary-foreground" : ""}`}>
            {open === index && <motion.span layoutId="open-chat" aria-hidden="true" transition={{ type: "spring", stiffness: 420, damping: 36 }} className="absolute inset-0 -z-10 rounded-[1.75rem] bg-primary max-lg:hidden" />}
            <Face src={photo} size="lg" />
            <span className="min-w-0"><span className="block truncate font-bold">{who}</span><span className="block truncate text-sm">{wants}</span></span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function ChatRoom({ chat, helper = "Helper", className = "" }) {
  const { threads, open, reading, close, draft, setDraft, send, busy, messages } = chat;
  const log = useRef(null);
  const thread = threads[open];
  useEffect(() => {
    log.current.scrollTop = log.current.scrollHeight;
  }, [messages.length, busy, open]);
  return (
      <section aria-label={`Chat with ${thread.who}`} className={`flex h-[calc(100dvh-17.5rem)] min-h-[21rem] flex-col rounded-[1.75rem] lg:h-[max(26rem,calc(100dvh-11.5rem))] ${className} ${reading ? "" : "max-lg:hidden"}`}>
        <style>{CSS}</style>
        <div className="flex items-center gap-3 p-2"><IconButton variant="ghost" className="rounded-full lg:hidden" aria-label="Back to all chats" onClick={close} icon={<ArrowLeft size={20} aria-hidden="true" />} /><h2 className="text-lg font-bold text-foreground">{thread.who}</h2></div>
        <div ref={log} role="log" tabIndex={0} aria-label="Messages" className={`flex-1 space-y-2.5 overflow-y-auto rounded-3xl p-2 ${focusRing}`}>
          {messages.map(([from, text], index) => (
            <motion.div key={`${open}-${index}`} initial={{ opacity: 0, y: 14, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: index < thread.messages.length ? index * 0.08 : 0 }} className={`flex ${from === "them" ? "" : "justify-end"}`}>
              <p className={`max-w-[80%] rounded-3xl px-5 py-3 leading-6 [overflow-wrap:anywhere] ${LOOK[from]}`}><span className="sr-only">{{ them: thread.who, bot: helper, me: "You" }[from]}: </span>{text}</p>
            </motion.div>
          ))}
          {busy && <p className="flex w-fit gap-1.5 rounded-3xl rounded-bl-lg bg-muted px-5 py-5"><span className="sr-only">{thread.who} is typing</span>{[0, 1, 2].map((dot) => <span key={dot} aria-hidden="true" style={{ animationDelay: `${dot * 0.15}s` }} className="typing-dot size-2 rounded-full bg-foreground" />)}</p>}
        </div>
        <form onSubmit={send} className="flex items-end gap-2 pt-3">
          <div className="flex-1"><Input label="Your message" labelClassName="sr-only" placeholder="Write a message" value={draft} onChange={(event) => setDraft(event.target.value)} /></div>
          <IconButton type="submit" size="md" className="shrink-0 rounded-full text-primary-foreground!" aria-label="Send" disabled={!draft.trim()} icon={<SendHorizontal size={18} aria-hidden="true" />} />
        </form>
      </section>
  );
}

/** The list of chats beside the open one; phones show one or the other. */
export default function DashboardMessages({ chat, helper }) {
  return <div className="grid grid-cols-1 gap-4 lg:grid-cols-[19rem_minmax(0,1fr)]"><ChatList chat={chat} /><ChatRoom chat={chat} helper={helper} className="bg-card p-3 sm:p-5" /></div>;
}
