"use client";

import { useState } from "react";
import { Badge, Button, Checkbox, Progress } from "@neuctra/ui";
import { ArrowRight } from "lucide-react";

const TASKS = ["Send the laptop", "Open email account", "Book lunch with the team", "Share the first-week plan"];

export default function HeroSplit() {
  const [done, setDone] = useState([TASKS[0], TASKS[1]]);
  const toggle = (task) => setDone((list) => (list.includes(task) ? list.filter((item) => item !== task) : [...list, task]));

  return (
    <section className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-20 lg:grid-cols-[1.1fr_1fr] lg:py-28">
      <div>
        <h1 className="text-5xl font-semibold leading-[1.02] tracking-tight text-foreground sm:text-6xl">A first day worth remembering.</h1>
        <p className="mt-6 max-w-md text-lg leading-8 text-secondary">Firstday gives every new hire a plan, and every manager one list to finish.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" iconAfter={<ArrowRight size={16} />}>Plan a first day</Button>
          <Button size="lg" variant="ghost">See a sample plan</Button>
        </div>
      </div>
      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-lg font-semibold text-foreground">Amara starts Monday</p>
            <p className="mt-1 text-sm text-secondary">Tick a task. This list works.</p>
          </div>
          <Badge text={done.length === TASKS.length ? "Ready" : `${TASKS.length - done.length} left`} variant={done.length === TASKS.length ? "solid" : "soft"} />
        </div>
        <Progress value={(done.length / TASKS.length) * 100} label="Tasks finished" className="mt-6" />
        <ul className="mt-6 divide-y divide-border">
          {TASKS.map((task) => (
            <li key={task} className="py-3.5">
              <Checkbox label={task} checked={done.includes(task)} onCheckedChange={() => toggle(task)} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
