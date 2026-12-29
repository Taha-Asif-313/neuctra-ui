"use client";

import { useState } from "react";
import { Avatar, AvatarGroup, Badge, Button, IconButton } from "@neuctra/ui";
import { ArrowLeft, ArrowRight, Plus } from "lucide-react";

const COLUMNS = ["Ideas", "Doing", "Review", "Done"];
const START = [
  { id: 1, title: "Rewrite the welcome email", tag: "Copy", who: "MS", column: 0 },
  { id: 2, title: "Test checkout on slow phones", tag: "Research", who: "ES", column: 0 },
  { id: 3, title: "Gift cards", tag: "Feature", who: "NH", column: 1 },
  { id: 4, title: "Photos for spring range", tag: "Content", who: "JA", column: 1 },
  { id: 5, title: "Returns page", tag: "Feature", who: "ES", column: 2 },
  { id: 6, title: "Faster search", tag: "Speed", who: "MS", column: 3 },
];

export default function AppKanban() {
  const [cards, setCards] = useState(START);
  const move = (id, column) => setCards((list) => list.map((card) => (card.id === id ? { ...card, column } : card)));
  return (
    <main className="flex h-dvh flex-col bg-background">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-5 py-4">
        <h1 className="text-lg font-semibold text-foreground">Spring release</h1>
        <div className="flex items-center gap-4"><AvatarGroup size="sm" max={3}>{["MS", "ES", "NH", "JA"].map((who) => <Avatar key={who} fallback={who} size="sm" alt="" />)}</AvatarGroup><Button iconBefore={<Plus size={16} />}>Add card</Button></div>
      </header>
      <div className="flex min-h-0 flex-1 snap-x gap-4 overflow-x-auto p-5" role="region" aria-label="Board" tabIndex={0}>
        {COLUMNS.map((name, column) => {
          const shown = cards.filter((card) => card.column === column);
          return (
            <section
              key={name}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => move(Number(event.dataTransfer.getData("text/plain")), column)}
              className="flex w-72 shrink-0 snap-start flex-col rounded-xl bg-muted p-3 lg:w-auto lg:flex-1"
            >
              <h2 className="flex items-center justify-between px-2 pb-3 pt-1 text-sm font-semibold text-foreground">{name}<span className="font-normal text-secondary">{shown.length}</span></h2>
              <ul className="min-h-24 flex-1 space-y-3 overflow-y-auto">
                {shown.map((card) => (
                  <li key={card.id} draggable onDragStart={(event) => event.dataTransfer.setData("text/plain", String(card.id))} className="cursor-grab rounded-lg border border-border bg-background p-4 active:cursor-grabbing">
                    <Badge text={card.tag} variant="soft" />
                    <p className="mt-3 font-medium leading-snug text-foreground">{card.title}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <Avatar fallback={card.who} size="xs" alt="" />
                      <span className="flex gap-1">
                        <IconButton size="xs" variant="ghost" icon={<ArrowLeft size={14} />} aria-label={`Move ${card.title} left`} disabled={column === 0} onClick={() => move(card.id, column - 1)} />
                        <IconButton size="xs" variant="ghost" icon={<ArrowRight size={14} />} aria-label={`Move ${card.title} right`} disabled={column === COLUMNS.length - 1} onClick={() => move(card.id, column + 1)} />
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </main>
  );
}
