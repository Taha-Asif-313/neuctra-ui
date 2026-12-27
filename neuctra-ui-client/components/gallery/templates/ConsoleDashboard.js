"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button, IconButton } from "@neuctra/ui";
import { Activity, AppWindow, BadgeCheck, BellRing, BookOpen, Check, ChevronRight, CreditCard, Database, Globe, HardDrive, House, KeyRound, LifeBuoy, LogIn, PanelLeft, Plug, Plus, ShieldCheck, Timer, TriangleAlert, UserPlus, UserRound, Users, UsersRound, Webhook, Zap } from "lucide-react";
import { AllLinks, Area, Box, Desk, Feed, Finder, Head, list, Mark, MenuButton, Meter, More, number, PageBody, PageTitle, person, Pick, SideDrawer, small, Stat, Tag, Theme, useDesk } from "./compactKit";
import { EASE, Reload } from "./dashboardKit";

const APPS = list(["name", "sub", "users", "requests", "region", "status"],
  ["Harbour Books", "Web shop", 4180, 61200, "Frankfurt", "Live"], ["Tidy Parcel", "iPhone and Android", 2960, 38400, "Frankfurt", "Live"], ["Studio Rota", "Staff planner", 640, 12900, "Dublin", "Live"], ["Night Market", "Event tickets", 380, 7600, "Dublin", "Live"], ["Fern Clinic", "Bookings", 52, 1900, "Frankfurt", "Testing"], ["Old Rota", "Replaced in spring", 0, 0, "Dublin", "Paused"]);
const NEWS = list(["who", "text", "when", "icon"],
  ["Harbour Books", "had 41 new sign-ups since midnight.", "08:52", UserPlus], ["Noor Haddad", "made a new server key for Tidy Parcel.", "08:31", KeyRound], ["Tidy Parcel", "refused 12 sign-ins from an unknown address.", "07:44", TriangleAlert], ["Theo Lindqvist", "added studio-rota.example to the allowed sites.", "Yesterday", Globe], ["Fern Clinic", "had its first test sign-in.", "Yesterday", LogIn], ["Lena Brandt", "joined the team as an editor.", "Monday", UsersRound], ["Old Rota", "was paused.", "Monday", HardDrive]);

const GROUPS = [
  ["Workspace", [
    { id: "home", label: "Overview", title: "Good morning, Noor", text: "Six apps, and everything is answering.", icon: House },
    { id: "apps", label: "Applications", text: "Every app that signs people in through Gatepost.", icon: AppWindow, type: "table", marks: true, add: "New app", rows: APPS, columns: [["users", "People", "num"], ["requests", "Requests", "num"], ["region", "Region", "text"]], stages: ["Testing", "Paused", "Live"], bad: ["Paused"] },
    { id: "users", label: "Users", text: "The people who sign in to your apps.", icon: Users, type: "table", marks: true, add: "Invite someone", rows: list(["name", "sub", "app", "seen", "visits", "status"], ["Amara Osei", "amara@example.com", "Harbour Books", "4 min ago", 212, "Active"], ["Jonas Weber", "jonas@example.com", "Tidy Parcel", "1 hour ago", 88, "Active"], ["Mei Tanaka", "mei@example.com", "Harbour Books", "Today", 143, "Active"], ["Pablo Ruiz", "pablo@example.com", "Night Market", "Yesterday", 9, "Invited"], ["Greta Holm", "greta@example.com", "Studio Rota", "Tuesday", 61, "Active"], ["Unknown visitor", "x93@example.net", "Tidy Parcel", "Tuesday", 2, "Blocked"], ["Sam Whitlock", "sam@example.com", "Fern Clinic", "Last week", 4, "Invited"]), columns: [["app", "App", "text"], ["seen", "Last seen", "text"], ["visits", "Sign-ins", "num"]], stages: ["Invited", "Blocked", "Active"], bad: ["Blocked"] },
    { id: "keys", label: "API keys", text: "Server keys stay on your server. Site keys may be seen by anyone.", icon: KeyRound, type: "table", add: "New key", rows: list(["name", "sub", "app", "used", "calls", "status"], ["Harbour server", "sk_sample_4f2a", "Harbour Books", "Just now", 40100, "Active"], ["Harbour site", "pk_sample_81bc", "Harbour Books", "Just now", 21100, "Active"], ["Parcel server", "sk_sample_c07d", "Tidy Parcel", "2 min ago", 25800, "Active"], ["Parcel phone app", "pk_sample_9e13", "Tidy Parcel", "2 min ago", 12600, "Active"], ["Rota server", "sk_sample_55a0", "Studio Rota", "Today", 12900, "Active"], ["Old rota server", "sk_sample_0b77", "Old Rota", "In March", 0, "Switched off"]), columns: [["app", "App", "text"], ["used", "Last used", "text"], ["calls", "Requests", "num"]], stages: ["Switched off", "Active"], bad: ["Switched off"] },
    { id: "hooks", label: "Webhooks", text: "Messages we send to your server when something happens.", icon: Webhook, type: "cards", switches: true, rows: list(["name", "text", "meta", "on"], ["Someone signs up", "Sent once for every new account, with the name and the app.", "41 sent today", true], ["Someone signs in", "Sent for each sign-in. This one gets busy.", "612 sent today", false], ["Password changed", "Good for sending your own confirmation email.", "3 sent today", true], ["Account deleted", "Use it to clear your own records too.", "None today", true], ["Sign-in refused", "Sent after three wrong tries in a row.", "12 sent today", true]) },
  ]],
  ["Watch", [
    { id: "requests", label: "Requests", text: "How busy your apps are, and how fast we answer.", icon: Activity, type: "report", stats: [{ icon: Zap, label: "Requests", value: 122000, hint: "This month" }, { icon: Timer, label: "Answer time", value: 84, format: (value) => `${number(value)} ms`, hint: "Half are faster" }, { icon: TriangleAlert, label: "Errors", value: 122, hint: "One in a thousand" }, { icon: LogIn, label: "Sign-ins", value: 18420, hint: "This month" }], chart: { title: "Requests per hour", text: "Today, up to now", data: [210, 160, 140, 180, 420, 960, 1480, 1720, 1610, 1540, 1690, 1830], names: ["00", "02", "04", "06", "08", "10", "12", "14", "16", "18", "20", "22"].map((hour) => `${hour}:00`) }, parts: { title: "By app", rows: APPS.slice(0, 5).map(({ name, requests }) => [name, requests]) } },
    { id: "news", label: "Activity", text: "What people and apps did, newest first.", icon: Database, type: "feed", rows: NEWS },
    { id: "alerts", label: "Alerts", text: "Choose what we should write to you about.", icon: BellRing, type: "cards", switches: true, rows: list(["name", "text", "meta", "on"], ["Many refused sign-ins", "More than 20 in ten minutes on one app.", "Last alert on Tuesday", true], ["Slow answers", "When half of all answers take over 300 ms.", "No alert so far", true], ["Plan limit near", "At 80 percent of requests or people.", "No alert so far", true], ["New device", "When a team member signs in somewhere new.", "Last alert on Monday", false]) },
  ]],
  ["Access", [
    { id: "roles", label: "Roles", text: "What each kind of person may do.", icon: ShieldCheck, type: "cards", rows: list(["name", "text", "meta"], ["Owner", "Everything, plus payment and deleting an app.", "1 person"], ["Editor", "Changes apps, keys and users. Cannot see payment.", "2 people"], ["Helper", "Looks up users and resets passwords.", "3 people"], ["Viewer", "Reads numbers and activity, changes nothing.", "1 person"]) },
    { id: "sites", label: "Allowed sites", text: "Only these addresses may use your site keys.", icon: Globe, type: "table", add: "Add a site", rows: list(["name", "sub", "app", "checked", "status"], ["harbour-books.example", "Main site", "Harbour Books", "Today", "Allowed"], ["tidy-parcel.example", "Main site", "Tidy Parcel", "Today", "Allowed"], ["studio-rota.example", "Staff page", "Studio Rota", "Yesterday", "Allowed"], ["fern-clinic.example", "Test site", "Fern Clinic", "Never", "Waiting"]), columns: [["app", "App", "text"], ["checked", "Last seen", "text"]], stages: ["Waiting", "Allowed"] },
    { id: "plugs", label: "Integrations", text: "Other tools that work with your sign-in.", icon: Plug, type: "cards", switches: true, rows: list(["name", "text", "meta", "on"], ["Email sender", "Sends codes and reset links from your own address.", "Used by 4 apps", true], ["Text messages", "Sends codes to phones.", "Used by 1 app", true], ["Company sign-in", "Lets staff use the account they already have.", "Used by 1 app", false], ["Spreadsheet export", "A fresh list of users every Monday.", "Next one on Monday", false]) },
  ]],
  ["Account", [
    { id: "team", label: "Team", text: "The people who can open this console.", icon: UsersRound, type: "table", add: "Add a colleague", rows: list(["name", "sub", "role", "seen", "photo", "status"], ["Noor Haddad", "noor@example.com", "Owner", "Now", person(1), "Joined"], ["Theo Lindqvist", "theo@example.com", "Editor", "1 hour ago", person(2), "Joined"], ["Lena Brandt", "lena@example.com", "Editor", "Yesterday", person(3), "Joined"], ["Jun Takeda", "jun@example.com", "Helper", "Never", person(4), "Invited"]), columns: [["role", "Role", "text"], ["seen", "Last seen", "text"]], stages: ["Invited", "Joined"] },
    { id: "plan", label: "Plan", text: "What you use, and what the other plans give you.", icon: CreditCard, type: "plan", values: { plan: "Growing" }, used: [["Requests", 61, "122,000 of 200,000"], ["People", 82, "8,212 of 10,000"], ["Apps", 60, "6 of 10"], ["Team", 80, "4 of 5"]], plans: [["Starting", 0, ["2 apps", "1,000 people", "Email help"]], ["Growing", 29, ["10 apps", "10,000 people", "5 team members"]], ["Busy", 99, ["Any number of apps", "100,000 people", "Help within an hour"]]] },
    { id: "profile", label: "Profile", text: "Your name and how you sign in.", icon: UserRound, type: "settings", values: { name: "Noor Haddad", email: "noor@example.com", codes: true, news: false, days: "30 days" }, sections: [["You", [["name", "Name", "Shown to your team"], ["email", "Email", "For sign-in and alerts"]]], ["Safety", [["codes", "Ask for a code", "Every time you use a new device"], ["days", "Stay signed in", "After that you sign in again", ["1 day", "30 days", "90 days"]]]], ["Letters", [["news", "Monthly news", "What changed in Gatepost"]]]] },
    { id: "help", label: "Support", text: "Write to us. A person answers.", icon: LifeBuoy, type: "chat", threads: [{ who: "Oskar from Gatepost", photo: person(5), wants: "Your question about regions", messages: [["me", "Can we move Studio Rota to Frankfurt?"], ["them", "Yes. It takes about two minutes and nobody is signed out."]], reply: "I can start it tonight at 22:00. Does that work?" }, { who: "Ines from Gatepost", photo: person(6), wants: "Your bill for March", messages: [["them", "The corrected bill is in your inbox."], ["me", "Got it, thank you."]], reply: "Happy to help. Write any time." }] },
    { id: "docs", label: "Documentation", text: "Short guides, most read first.", icon: BookOpen, type: "cards", rows: list(["name", "text", "meta"], ["Your first sign-in", "From an empty page to a working sign-in form.", "6 minutes"], ["Server or site key?", "Which one goes where, and what happens if you mix them up.", "3 minutes"], ["Move your users", "Bring the people you already have, passwords included.", "9 minutes"], ["Codes by email", "Set your own sender and your own words.", "4 minutes"], ["Test safely", "Use a test app that never sends real mail.", "3 minutes"]) },
  ]],
];

const WEEK = { data: [3100, 3900, 4200, 4050, 4700, 3300, 2950], before: [2900, 3300, 3700, 3800, 4100, 3000, 2700], names: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] };
const MONTH = { data: [22400, 24100, 24800, 24500, 26200], before: [20100, 21900, 22600, 23000, 24000], names: ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5"] };

function Home({ desk }) {
  const [range, setRange] = useState("Week");
  const { go, data } = desk;
  const chart = range === "Week" ? WEEK : MONTH;
  const total = chart.data.reduce((sum, value) => sum + value, 0);
  const people = data.apps.reduce((sum, { users }) => sum + users, 0);
  const steps = [["Make an app", data.apps.length > 0, "apps"], ["Make a key", data.keys.length > 0, "keys"], ["Allow every site", data.sites.every(({ status }) => status === "Allowed"), "sites"], ["Have the whole team join", data.team.every(({ status }) => status === "Joined"), "team"]];
  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="min-w-0 space-y-3">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat solid order={0} icon={AppWindow} label="Apps" value={data.apps.length} share={data.apps.length / 10} hint={`${data.apps.filter(({ status }) => status === "Live").length} are live`} onClick={() => go("apps")} />
          <Stat order={1} icon={Users} label="People" value={people} share={people / 10000} hint="10,000 in your plan" onClick={() => go("users")} />
          <Stat order={2} icon={KeyRound} label="Working keys" value={data.keys.filter(({ status }) => status === "Active").length} share={data.keys.filter(({ status }) => status === "Active").length / data.keys.length} hint={`${data.keys.length} made so far`} onClick={() => go("keys")} />
          <Stat order={3} icon={Zap} label="Requests" value={122000} share={0.61} hint="200,000 in your plan" onClick={() => go("requests")} />
        </div>
        <Box order={2}><Head text={`${number(total)} in total, busiest ${chart.names[chart.data.indexOf(Math.max(...chart.data))]}`} action={<Pick label="Time" value={range} onChange={setRange} options={["Week", "Month"]} />}>Requests</Head><Area key={range} label="Requests over time" {...chart} now={`This ${range.toLowerCase()}`} /></Box>
        <Box order={3}><Head action={<More onClick={() => go("apps")} />}>Your apps</Head><ul>{data.apps.slice(0, 5).map(({ id, name, sub, users, status }) => <li key={id} className="flex items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-muted"><Mark name={name} /><p className="min-w-0 flex-1"><span className="block truncate font-medium">{name}</span><span className={`block truncate ${small}`}>{sub}</span></p><span className={`tabular-nums max-sm:hidden ${small}`}>{number(users)} people</span><Tag tone={status === "Live" ? "good" : status === "Paused" ? "bad" : "plain"}>{status}</Tag></li>)}</ul></Box>
      </div>
      <div className="min-w-0 space-y-3">
        <Box order={1}><div className="flex items-center gap-3"><Mark name="Noor Haddad" photo={person(1)} /><p><span className="flex items-center gap-1 font-semibold">Noor Haddad<BadgeCheck size={13} className="text-(--lift)" aria-hidden="true" /></span><span className={small}>Owner, {data.plan.plan} plan</span></p></div><div className="mt-4 space-y-3"><Meter label="Requests" value={61} text="122k of 200k" /><Meter label="People" value={people / 100} text={`${number(people)} of 10k`} /></div><Button size="xs" variant="secondary" fullWidth className="mt-4 min-h-8 rounded-full" onClick={() => go("plan")}>See your plan</Button></Box>
        <Box order={2}><Head text={`${steps.filter(([, done]) => done).length} of ${steps.length} done`}>Finish setting up</Head><ul className="space-y-1">{steps.map(([label, done, page]) => <li key={label}><button type="button" onClick={() => go(page)} className="flex min-h-8 w-full cursor-pointer items-center gap-2.5 rounded-lg text-left"><span aria-hidden="true" className={`grid size-5 place-items-center rounded-full ${done ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{done && <Check size={11} />}</span><span className={done ? "text-secondary" : "font-medium"}>{label}<span className="sr-only">{done ? ", done" : ", open"}</span></span></button></li>)}</ul></Box>
        <Box order={3}><Head action={<More onClick={() => go("news")} />}>Just now</Head><Feed rows={data.news.slice(0, 3)} /></Box>
      </div>
    </div>
  );
}

function Logo({ tight }) {
  return <span className="flex h-9 items-center gap-2.5 px-1.5"><span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><ShieldCheck size={15} /></span>{!tight && <><b className="text-sm font-semibold">Gatepost</b><span className="rounded-md bg-muted px-1.5 text-[11px] font-medium text-secondary">Console</span></>}</span>;
}

export default function ConsoleDashboard() {
  const desk = useDesk(GROUPS);
  const [folded, setFolded] = useState(false);
  const group = GROUPS.find(([, items]) => items.some(({ id }) => id === desk.page.id))[0];
  const upgrade = <div className="mt-4 rounded-xl bg-muted p-3"><p className="text-xs font-semibold">82% of your people used</p><p className={`mt-0.5 ${small}`}>Busy gives you ten times the room.</p><Button size="xs" className="mt-2.5 min-h-8 rounded-full" onClick={() => desk.go("plan")}>Compare plans</Button></div>;
  return (
    <Desk desk={desk} className="bg-background lg:flex lg:gap-2 lg:p-2">
      <Theme light={["#0f766e", "#0f766e", "#eff4f3", "#10201e", "#4a5e5b", "#e8efed", "#ffffff", "#d5e0dd"]} dark={["#0d8479", "#5eead4", "#0a100f", "#eaf2f0", "#a3b5b1", "#1c2826", "#121a19", "#273330"]} />
      <motion.aside aria-label="Sidebar" initial={false} animate={{ width: folded ? 60 : 224 }} transition={{ duration: 0.3, ease: EASE }} className="sticky top-2 hidden h-[calc(100dvh-1rem)] shrink-0 flex-col overflow-hidden rounded-2xl border border-border bg-card p-2 lg:flex">
        <Logo tight={folded} /><div className="mt-3 min-h-0 flex-1 overflow-y-auto overscroll-contain"><AllLinks desk={desk} tight={folded} /></div>{!folded && upgrade}
      </motion.aside>
      <SideDrawer desk={desk}><Logo /><AllLinks desk={desk} name="drawer" className="mt-3 flex-1" />{upgrade}</SideDrawer>
      <div className="flex min-h-dvh min-w-0 flex-1 flex-col bg-card lg:min-h-[calc(100dvh-1rem)] lg:rounded-2xl lg:border lg:border-border">
        <header className="sticky top-0 z-30 flex h-12 items-center gap-2 bg-card px-3 lg:top-2 lg:rounded-t-2xl">
          <MenuButton desk={desk} />
          <IconButton variant="ghost" size="sm" className="hidden rounded-full lg:inline-flex" aria-label={folded ? "Open the sidebar" : "Fold the sidebar"} onClick={() => setFolded(!folded)} icon={<PanelLeft size={15} aria-hidden="true" />} />
          <p className="flex min-w-0 flex-1 items-center gap-1.5 text-xs text-secondary"><span className="max-sm:hidden">{group}</span><ChevronRight size={12} aria-hidden="true" className="max-sm:hidden" /><span className="truncate font-medium text-foreground">{desk.page.label}</span></p>
          <Finder desk={desk} className="sm:w-52" /><Reload loading={desk.loading} onClick={desk.reload} className="size-8! [&_svg]:size-3.5" />
        </header>
        <main className="flex-1 bg-background p-3 sm:p-5 lg:mx-2 lg:mb-2 lg:rounded-xl">
          <div className="mx-auto max-w-6xl"><PageTitle desk={desk}>{desk.page.id === "home" && <Button size="xs" className="min-h-8 rounded-full" iconBefore={<Plus size={13} aria-hidden="true" />} onClick={() => desk.go("apps")}>New app</Button>}</PageTitle><PageBody desk={desk} views={{ home: <Home desk={desk} /> }} /></div>
        </main>
      </div>
    </Desk>
  );
}
