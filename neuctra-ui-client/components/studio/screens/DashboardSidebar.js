"use client";

import { useState } from "react";
import { AppShell, Avatar, Badge, Button, Card, CardHeader, Sidebar, Sparkline, Stat, Timeline, ToggleGroup } from "@neuctra/ui";
import { CalendarDays, ClipboardList, LayoutDashboard, Settings, Stethoscope, Users } from "lucide-react";

const SECTIONS = [
  { title: "Clinic", items: [{ id: "today", label: "Today", icon: <LayoutDashboard size={18} /> }, { id: "calendar", label: "Calendar", icon: <CalendarDays size={18} />, badge: "8" }, { id: "patients", label: "Patients", icon: <Users size={18} /> }] },
  { title: "Manage", items: [{ id: "staff", label: "Staff", icon: <Stethoscope size={18} /> }, { id: "forms", label: "Forms", icon: <ClipboardList size={18} /> }, { id: "settings", label: "Settings", icon: <Settings size={18} /> }] },
];
const VISITS = { week: [31, 38, 35, 42, 40, 18, 9], month: [120, 134, 128, 151, 149, 162, 158, 171] };
const NEXT = [
  { title: "Dana Whitlock", description: "Follow-up, room 2", time: "10:30", status: "active" },
  { title: "Omar Aziz", description: "First visit, room 1", time: "11:00", status: "pending" },
  { title: "Lin Zhao", description: "Vaccination, room 3", time: "11:20", status: "pending" },
];

export default function DashboardSidebar() {
  const [active, setActive] = useState("today");
  const [range, setRange] = useState("week");
  return (
    <AppShell
      sidebar={<Sidebar sections={SECTIONS} activeId={active} onSelect={setActive} header={<span className="font-semibold text-foreground">Alder Clinic</span>} footer={<div className="flex items-center gap-3"><Avatar fallback="ID" size="sm" alt="" /><span className="text-sm text-foreground">Ines Duarte</span></div>} className="w-full border-r-0" />}
      header={<div className="flex w-full items-center justify-between gap-4"><h1 className="text-lg font-semibold text-foreground">Tuesday, 12 May</h1><Button>New appointment</Button></div>}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Booked today" value="34" trend="up" trendValue="6" description="vs last Tuesday" />
        <Stat label="Average wait" value="9 min" description="3 min less than last week" />
        <Stat label="Missed visits" value="2" description="Both have been called" />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader title="Visits" description={range === "week" ? "This week, by day" : "Last eight weeks"} action={<ToggleGroup size="sm" value={range} onChange={(value) => value && setRange(value)} options={[{ value: "week", label: "Week" }, { value: "month", label: "8 weeks" }]} />} />
          <div className="pt-6"><Sparkline key={range} data={VISITS[range]} responsive fill height={220} ariaLabel="Visits over time" /></div>
        </Card>
        <Card>
          <CardHeader title="Up next" action={<Badge text="3 waiting" variant="soft" />} />
          <div className="pt-5"><Timeline items={NEXT} /></div>
        </Card>
      </div>
    </AppShell>
  );
}
