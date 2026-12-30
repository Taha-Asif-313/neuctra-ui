"use client";

import { useEffect, useState } from "react";
import { Button, IconButton } from "@neuctra/ui";
import { ArrowLeft, CircleCheck, Delete } from "lucide-react";

const LENGTH = 4;

export default function MobileCode() {
  const [code, setCode] = useState("");
  const [wait, setWait] = useState(30);
  const done = code.length === LENGTH;
  useEffect(() => {
    if (!wait) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);
  const press = (key) => setCode((now) => (now + key).slice(0, LENGTH));
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col bg-background px-6 pb-6 pt-4 text-foreground">
      <IconButton variant="ghost" size="lg" aria-label="Back" className="-ml-3" icon={<ArrowLeft size={22} aria-hidden="true" />} />
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">Check your messages</h1>
      <p className="mt-2 leading-6 text-secondary">We sent a 4-digit code to 07700 900 142.</p>

      <div role="img" aria-label={`${code.length} of ${LENGTH} digits entered`} className="mt-8 grid grid-cols-4 gap-3">
        {Array.from({ length: LENGTH }, (_, index) => (
          <span key={index} className={`grid h-16 place-items-center rounded-xl border-2 text-2xl font-semibold tabular-nums ${index === code.length ? "border-primary" : code[index] ? "border-foreground" : "border-border"}`}>{code[index]}</span>
        ))}
      </div>
      <div role="status" className="mt-5 flex min-h-10 items-center text-sm">
        {done ? <span className="flex items-center gap-2 font-medium text-primary"><CircleCheck size={18} aria-hidden="true" />Code accepted</span> : wait ? <span className="text-secondary">Send a new code in {wait} s</span> : <Button variant="link" className="px-0" onClick={() => setWait(30)}>Send a new code</Button>}
      </div>

      <div role="group" aria-label="Number pad" className="mt-auto grid grid-cols-3 gap-2 pt-6">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((key) => <Key key={key} onClick={() => press(key)}>{key}</Key>)}
        <span />
        <Key onClick={() => press("0")}>0</Key>
        <Key label="Delete last digit" onClick={() => setCode(code.slice(0, -1))}><Delete size={24} aria-hidden="true" /></Key>
      </div>
    </div>
  );
}

const Key = ({ label, onClick, children }) => (
  <button type="button" aria-label={label} onClick={onClick} className="grid h-16 place-items-center rounded-2xl bg-muted text-2xl font-medium transition-colors hover:bg-accent active:bg-primary active:text-primary-foreground focus-visible:outline-2 focus-visible:outline-primary">{children}</button>
);
