"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@neuctra/ui";
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, BadgePercent, Banknote, BookUser, Building2, ChartColumn, ChevronDown, FileCheck2, FileText, House, Landmark, MessagesSquare, Package, PiggyBank, Plus, Receipt, ReceiptText, Repeat, Scale, Settings, ShoppingCart, Truck, UsersRound, Wallet } from "lucide-react";
import { Bars, Box, Desk, Finder, Head, Links, list, Mark, Meter, More, PageBody, PageTitle, person, PhoneBar, Pick, small, Stat, Tag, Theme, useDesk } from "./compactKit";
import { Count, EASE, euro, focusRing, press, Reload } from "./dashboardKit";

const INVOICES = list(["name", "sub", "amount", "due", "days", "status"],
  ["Hotel Arnika", "Invoice 214", 4200, "2 June", 10, "Late"], ["Mill Street School", "Invoice 217", 1850, "18 June", 0, "Sent"], ["Osei Studio", "Invoice 218", 960, "24 June", 0, "Sent"], ["Fernway", "Invoice 219", 3400, "30 June", 0, "Draft"], ["Ruth Adler", "Invoice 209", 540, "8 May", 35, "Late"], ["Harbour Books", "Invoice 216", 2750, "6 June", 0, "Paid"], ["Tidy Parcel", "Invoice 215", 1300, "4 June", 0, "Paid"]);
const BILLS = list(["name", "sub", "amount", "due", "status"], ["Rent", "Workshop", 1900, "15 June", "To pay"], ["Oak and ash", "Timber yard", 2340, "17 June", "To pay"], ["Electricity", "May", 310, "20 June", "To pay"], ["Van repair", "Brakes", 480, "3 June", "Paid"], ["Accountant", "Second quarter", 650, "28 June", "To pay"]);
const PAYMENTS = list(["name", "sub", "amount", "date", "way", "status"], ["Harbour Books", "Invoice 216", 2750, "11 June", "In", "Matched"], ["Timber yard", "Oak, first load", 1120, "10 June", "Out", "Matched"], ["Card machine", "Shop sales", 684, "10 June", "In", "Open"], ["Fuel", "Van", 92, "9 June", "Out", "Open"], ["Tidy Parcel", "Invoice 215", 1300, "9 June", "In", "Matched"], ["Phone", "Two numbers", 48, "8 June", "Out", "Matched"]);
const ACCOUNTS = list(["name", "sub", "amount"], ["Everyday", "Ends in 0412", 18420], ["Tax pot", "Ends in 0977", 9600], ["Savings", "Ends in 3300", 22500]);

const GROUPS = [
  ["Money", [
    { id: "home", label: "Overview", title: "Money, 12 June", text: "Enough for almost six months, two invoices are late.", icon: House },
    { id: "accounts", label: "Accounts", text: "Three pots, one total.", icon: Landmark, rows: ACCOUNTS },
    { id: "payments", label: "Payments", text: "Everything that came in or went out this week.", icon: ArrowLeftRight, type: "table", marks: true, add: "Add a payment", rows: PAYMENTS, columns: [["amount", "Amount", "money"], ["way", "In or out", "text"], ["date", "Date", "text"]], stages: ["Open", "Matched"] },
    { id: "goals", label: "Saving goals", text: "Put something aside while it is quiet.", icon: PiggyBank, type: "table", add: "New goal", rows: list(["name", "sub", "goal", "saved", "share"], ["New table saw", "By October", 6500, 4100, 63], ["Slow January", "Two months of rent", 3800, 3800, 100], ["Second van", "Some day", 18000, 2200, 12]), columns: [["goal", "Goal", "money"], ["saved", "Saved", "money"], ["share", "Reached", "bar"]] },
  ]],
  ["Sales", [
    { id: "invoices", label: "Invoices", text: "What others owe you.", icon: FileText, type: "table", marks: true, add: "New invoice", rows: INVOICES, columns: [["amount", "Amount", "money"], ["due", "Due", "text"], ["days", "Days late", "num"]], stages: ["Draft", "Sent", "Late", "Paid"], bad: ["Late"] },
    { id: "quotes", label: "Quotes", text: "Work you offered. Move a card when you hear back.", icon: FileCheck2, type: "table", board: true, marks: true, add: "New quote", rows: list(["name", "sub", "amount", "until", "status"], ["Garden bench", "For Fernway", 780, "20 June", "Writing"], ["Shop counter", "For Tidy Parcel", 5200, "25 June", "Sent"], ["Nine shelves", "For Hotel Arnika", 3100, "1 July", "Sent"], ["Reading corner", "For Mill Street School", 2400, "12 June", "Accepted"], ["Door frame", "For Ruth Adler", 390, "5 June", "Turned down"]), columns: [["amount", "Amount", "money"], ["until", "Good until", "text"]], stages: ["Writing", "Sent", "Turned down", "Accepted"] },
    { id: "clients", label: "Customers", text: "Who buys, and how fast they pay.", icon: BookUser, type: "table", marks: true, add: "New customer", rows: list(["name", "sub", "total", "days", "status"], ["Hotel Arnika", "Since 2021", 38400, 41, "Slow payer"], ["Harbour Books", "Since 2023", 14900, 9, "On time"], ["Mill Street School", "Since 2022", 11200, 22, "On time"], ["Tidy Parcel", "Since 2024", 6700, 6, "On time"], ["Osei Studio", "Since 2025", 3100, 13, "On time"], ["Ruth Adler", "Since 2025", 930, 48, "Slow payer"]), columns: [["total", "Bought so far", "money"], ["days", "Days to pay", "num"]], stages: ["Slow payer", "On time"], bad: ["Slow payer"] },
    { id: "products", label: "Products", text: "Prices you use again and again.", icon: Package, type: "table", add: "New product", rows: list(["name", "sub", "price", "cost", "sold"], ["Shelf, oak", "120 cm", 210, 84, 46], ["Stool", "Ash", 95, 31, 72], ["Bench", "Oak, 160 cm", 390, 148, 18], ["Repair hour", "Labour", 58, 0, 134]), columns: [["price", "Price", "money"], ["cost", "Material", "money"], ["sold", "Sold this year", "num"]] },
  ]],
  ["Costs", [
    { id: "bills", label: "Bills", text: "What you owe others.", icon: ReceiptText, type: "table", add: "Add a bill", rows: BILLS, columns: [["amount", "Amount", "money"], ["due", "Due", "text"]], stages: ["To pay", "Paid"] },
    { id: "receipts", label: "Receipts", text: "Small things, bought on the way.", icon: Receipt, type: "table", add: "Add a receipt", rows: list(["name", "sub", "amount", "kind", "status"], ["Screws and glue", "Hardware shop", 46, "Material", "Checked"], ["Fuel", "Van", 92, "Travel", "New"], ["Lunch with a customer", "Four people", 71, "Meals", "New"], ["Sandpaper", "Forty sheets", 28, "Material", "Checked"]), columns: [["amount", "Amount", "money"], ["kind", "Kind", "text"]], stages: ["New", "Checked"] },
    { id: "sellers", label: "Suppliers", text: "Who you buy from.", icon: Truck, type: "table", marks: true, add: "New supplier", rows: list(["name", "sub", "spent", "pay", "status"], ["Timber yard", "Oak, ash, beech", 16800, "14 days", "Regular"], ["Hardware shop", "Screws, glue", 1240, "At once", "Regular"], ["Van garage", "Service", 980, "30 days", "Regular"], ["Paint maker", "Oils and wax", 460, "14 days", "New"]), columns: [["spent", "Spent this year", "money"], ["pay", "Pay within", "text"]], stages: ["New", "Regular"] },
    { id: "repeats", label: "Subscriptions", text: "They leave your account by themselves. Switch off what you no longer use.", icon: Repeat, type: "cards", switches: true, rows: list(["name", "text", "meta", "on"], ["Phone", "Two numbers for the workshop.", "€48 on the 8th", true], ["Drawing program", "One seat.", "€32 on the 14th", true], ["Music for the shop", "Nobody remembers who ordered it.", "€15 on the 20th", true], ["Second website", "Replaced last year.", "€9 on the 1st", false]) },
  ]],
  ["Reports", [
    { id: "profit", label: "Profit", text: "This year, up to today.", icon: ChartColumn, type: "report", stats: [{ icon: Banknote, label: "Came in", value: 75100, format: euro, hint: "January to June" }, { icon: ShoppingCart, label: "Went out", value: 51300, format: euro, hint: "January to June" }, { icon: Scale, label: "Left over", value: 23800, format: euro, hint: "32 of every 100 euros" }, { icon: Wallet, label: "Your own pay", value: 12000, format: euro, hint: "Already taken out" }], chart: { title: "Left over each month", text: "After all costs", data: [1900, 2600, 3900, 4300, 5800, 5300], names: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"], format: euro }, parts: { title: "Where it went", format: euro, rows: [["Material", 21400], ["Rent", 11400], ["Pay", 12000], ["Van", 3900], ["Everything else", 2600]] } },
    { id: "budget", label: "Budget", text: "How much of June is already spent.", icon: BadgePercent, type: "table", add: "New budget", rows: list(["name", "sub", "plan", "spent", "share"], ["Material", "Wood, glue, screws", 4000, 3460, 87], ["Van", "Fuel and repairs", 600, 572, 95], ["Tools", "Blades and bits", 400, 120, 30], ["Meals", "With customers", 200, 71, 36]), columns: [["plan", "Planned", "money"], ["spent", "Spent", "money"], ["share", "Used", "bar"]] },
    { id: "tax", label: "Tax", text: "What to keep ready. Your accountant has the last word.", icon: Building2, type: "table", rows: list(["name", "sub", "amount", "due", "status"], ["Sales tax", "May", 2310, "10 July", "Open"], ["Income tax", "Second quarter", 4200, "10 June", "Paid"], ["Sales tax", "April", 1980, "10 June", "Paid"]), columns: [["amount", "Amount", "money"], ["due", "Due", "text"]], stages: ["Open", "Paid"], bad: ["Open"] },
  ]],
  ["Business", [
    { id: "team", label: "Team", text: "Who may see what.", icon: UsersRound, type: "table", add: "Add someone", rows: list(["name", "sub", "role", "photo", "status"], ["Theo Lindqvist", "theo@example.com", "Owner", person(2), "Joined"], ["Lena Brandt", "lena@example.com", "Accountant", person(3), "Joined"], ["Oskar Nilsen", "oskar@example.com", "Receipts only", person(5), "Invited"]), columns: [["role", "May do", "text"]], stages: ["Invited", "Joined"] },
    { id: "chat", label: "Messages", text: "Customers and your accountant.", icon: MessagesSquare, type: "chat", threads: [{ who: "Lena Brandt", photo: person(3), wants: "Receipts for May", messages: [["them", "Two receipts are missing for May. Fuel, and a lunch."], ["me", "I will take photos this afternoon."]], reply: "Perfect, then May is closed." }, { who: "Ruth Adler", wants: "Invoice 209", messages: [["me", "Did invoice 209 arrive? It was due on 8 May."]], reply: "Sorry, it was in my spam. Paying it now." }] },
    { id: "settings", label: "Settings", text: "What is printed on your invoices.", icon: Settings, type: "settings", values: { name: "Lindqvist Woodwork", days: "14 days", remind: true, copy: true }, sections: [["Invoices", [["name", "Business name", "At the top of every invoice"], ["days", "Pay within", "Used for new invoices", ["7 days", "14 days", "30 days"]]]], ["Letters", [["remind", "Remind late payers", "Three days after the due date"], ["copy", "Send me a copy", "Of everything that goes out"]]]] },
  ]],
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
const FLOW = [[9800, 7900], [10900, 8300], [12700, 8800], [13200, 8900], [15400, 9600], [13100, 7800]];
const sum = (rows) => rows.reduce((total, { amount }) => total + amount, 0);

function Card({ name, sub, amount, solid, order = 0 }) {
  return <motion.li initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: order * 0.06, duration: 0.4, ease: EASE }} className={`rounded-2xl p-4 ${solid ? "bg-primary text-primary-foreground" : "bg-muted"}`}><p className="flex items-center justify-between text-xs"><span className="font-semibold">{name}</span><span className={solid ? "" : "text-secondary"}>{sub}</span></p><p className="mt-5 text-xl font-semibold tracking-tight"><Count value={amount} format={euro} /></p></motion.li>;
}

function Home({ desk }) {
  const { go, data, save } = desk;
  const [show, setShow] = useState("Both");
  const byAge = (a, b) => b.days - a.days;
  const late = data.invoices.filter(({ status }) => status === "Late").sort(byAge);
  const waiting = data.invoices.filter(({ status }) => status === "Sent");
  const owed = data.bills.filter(({ status }) => status === "To pay");
  const total = sum(data.accounts);
  const ages = [["Not due yet", waiting], ["Up to 30 days late", late.filter(({ days }) => days <= 30)], ["Over 30 days late", late.filter(({ days }) => days > 30)]];
  const all = Math.max(1, sum([...late, ...waiting]));
  return (
    <div className="grid gap-3 lg:grid-cols-6">
      <Box className="flex flex-col justify-between rounded-2xl bg-primary p-5 text-primary-foreground lg:col-span-2"><div><h2 className="text-xs font-semibold">In all accounts</h2><p className="mt-1 text-3xl font-semibold tracking-tight"><Count value={total} format={euro} /></p><p className="mt-1">{euro(total - sum(owed))} once all bills are paid</p></div><div className="mt-5 grid grid-cols-2 gap-2"><Button size="xs" variant="secondary" className="min-h-9 rounded-full bg-card text-foreground!" onClick={() => go("invoices")}>New invoice</Button><Button size="xs" variant="ghost" className="min-h-9 rounded-full bg-white/15 text-primary-foreground! hover:bg-white/25!" onClick={() => go("accounts")}>Move money</Button></div></Box>
      <div className="grid grid-cols-2 gap-3 lg:col-span-4"><Stat order={1} icon={ArrowDownLeft} label="Came in, June" value={13100} format={euro} line={FLOW.map(([value]) => value)} hint="Since 1 June" onClick={() => go("payments")} /><Stat order={2} icon={ArrowUpRight} label="Went out, June" value={7800} format={euro} line={FLOW.map(([, value]) => value)} hint="Since 1 June" onClick={() => go("payments")} /><Stat order={3} icon={FileText} label="Others owe you" value={sum(late) + sum(waiting)} format={euro} hint={`${late.length + waiting.length} invoices, ${late.length} late`} onClick={() => go("invoices")} /><Stat order={4} icon={ReceiptText} label="You owe" value={sum(owed)} format={euro} hint={`${owed.length} bills`} onClick={() => go("bills")} /></div>
      <Box className="rounded-2xl border border-border bg-card p-4 lg:col-span-4"><Head text="Per month, this year" action={<Pick label="Show" value={show} onChange={setShow} options={["Both", "In", "Out"]} />}>In and out</Head><Bars key={show} height="h-44" format={euro} names={MONTHS} data={show === "Both" ? FLOW : FLOW.map((pair) => pair[show === "In" ? 0 : 1])} />{show === "Both" && <p className={`mt-3 flex gap-4 ${small}`}><span className="flex items-center gap-1.5"><span aria-hidden="true" className="size-2 rounded-full bg-primary" />In</span><span className="flex items-center gap-1.5"><span aria-hidden="true" className="size-2 rounded-full bg-foreground/50" />Out</span></p>}</Box>
      <Box order={1} className="rounded-2xl border border-border bg-card p-4 lg:col-span-2"><Head action={<More onClick={() => go("invoices")} />}>Waiting for money</Head><div className="space-y-4">{ages.map(([label, rows]) => <Meter key={label} label={label} value={(sum(rows) / all) * 100} text={euro(sum(rows))} />)}</div>{late[0] && <button type="button" onClick={() => go("chat")} className={`mt-5 w-full cursor-pointer rounded-xl bg-muted p-3 text-left ${press} ${focusRing}`}><b className="block font-semibold">{late[0].name} is {late[0].days} days late</b><span className={small}>Write a short reminder</span></button>}</Box>
      <Box className="rounded-2xl border border-border bg-card p-4 lg:col-span-3"><Head action={<More onClick={() => go("bills")} />}>Bills to pay</Head><ul><AnimatePresence initial={false} mode="popLayout">{owed.slice(0, 4).map(({ id, name, sub, amount, due }) => <motion.li key={id} layout exit={{ opacity: 0, x: 40 }} className="flex items-center gap-3 py-1.5"><Mark name={name} /><p className="min-w-0 flex-1"><span className="block truncate font-medium">{name}</span><span className={small}>{sub}, {due}</span></p><span className="font-semibold tabular-nums">{euro(amount)}</span><button type="button" aria-label={`Pay ${name}`} onClick={() => save("bills", data.bills.map((bill) => (bill.id === id ? { ...bill, status: "Paid" } : bill)), `${name} paid`)} className={`min-h-7 cursor-pointer rounded-full bg-muted px-3 text-xs font-semibold transition-colors hover:bg-primary hover:text-primary-foreground ${focusRing}`}>Pay</button></motion.li>)}</AnimatePresence></ul>{!owed.length && <p className="py-6 text-center text-secondary">Nothing left to pay.</p>}</Box>
      <Box order={1} className="rounded-2xl border border-border bg-card p-4 lg:col-span-3"><Head action={<More onClick={() => go("payments")} />}>Last payments</Head><ul>{data.payments.slice(0, 4).map(({ id, name, sub, amount, way, status }) => <li key={id} className="flex items-center gap-3 py-1.5"><span aria-hidden="true" className="grid size-8 place-items-center rounded-xl bg-muted">{way === "In" ? <ArrowDownLeft size={14} /> : <ArrowUpRight size={14} />}</span><p className="min-w-0 flex-1"><span className="block truncate font-medium">{name}</span><span className={small}>{sub}</span></p>{status === "Open" && <Tag>Open</Tag>}<span className="font-semibold tabular-nums">{way === "In" ? "+" : "-"}{euro(amount)}</span></li>)}</ul></Box>
    </div>
  );
}

function Accounts({ desk: { data: { accounts }, save } }) {
  const [from, setFrom] = useState("Everyday");
  const [to, setTo] = useState("Tax pot");
  const [amount, setAmount] = useState("500");
  const names = accounts.map(({ name }) => name);
  const value = Number(amount);
  const short = accounts.find(({ name }) => name === from).amount < value;
  const move = () => save("accounts", accounts.map((account) => ({ ...account, amount: account.amount + (account.name === to ? value : 0) - (account.name === from ? value : 0) })), `${euro(value)} moved to ${to}`);
  return (
    <div className="space-y-3">
      <ul className="grid gap-3 sm:grid-cols-3">{accounts.map((account, index) => <Card key={account.id} {...account} solid={!index} order={index} />)}</ul>
      <Box className="max-w-xl rounded-2xl border border-border bg-card p-4"><Head text="Between your own accounts">Move money</Head><div className="space-y-3"><div className="flex flex-wrap items-center justify-between gap-2"><span className="font-medium">From</span><Pick label="From" value={from} onChange={setFrom} options={names} /></div><div className="flex flex-wrap items-center justify-between gap-2"><span className="font-medium">To</span><Pick label="To" value={to} onChange={setTo} options={names} /></div><div className="flex flex-wrap items-center justify-between gap-2"><span className="font-medium">Amount</span><Pick label="Amount" value={amount} onChange={setAmount} options={[["100", "€100"], ["500", "€500"], ["1000", "€1,000"], ["2500", "€2,500"]]} /></div></div><Button size="xs" className="mt-4 min-h-9 rounded-full" disabled={from === to || short} onClick={move}>Move {euro(value)}</Button><p role="status" className={`mt-2 min-h-5 ${small}`}>{from === to ? "Pick two different accounts." : short ? "There is not enough in that account." : ""}</p></Box>
    </div>
  );
}

/** Groups that open and close. The group of the open page is always open. */
function Tree({ desk, name }) {
  const [open, setOpen] = useState(["Money", "Sales"]);
  return (
    <nav aria-label="Pages" className="space-y-1">
      {GROUPS.map(([label, items]) => {
        const here = items.some(({ id }) => id === desk.page.id);
        const shown = here || open.includes(label);
        return (
          <div key={label}>
            <button type="button" aria-expanded={shown} onClick={() => setOpen(open.includes(label) ? open.filter((item) => item !== label) : [...open, label])} className={`flex h-8 w-full cursor-pointer items-center justify-between rounded-xl px-2.5 text-xs font-semibold ${focusRing}`}>{label}<ChevronDown size={13} aria-hidden="true" className={`transition-transform duration-300 ${shown ? "" : "-rotate-90"}`} /></button>
            <AnimatePresence initial={false}>{shown && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: EASE }} className="overflow-hidden"><div className="ml-3 border-l-2 border-border pb-2 pl-1.5"><Links desk={desk} items={items} name={name} badges={{ invoices: desk.data.invoices.filter(({ status }) => status === "Late").length, bills: desk.data.bills.filter(({ status }) => status === "To pay").length }} /></div></motion.div>}</AnimatePresence>
          </div>
        );
      })}
    </nav>
  );
}

export default function FinanceDashboard() {
  const desk = useDesk(GROUPS);
  const logo = <p className="flex items-center gap-2 px-2 py-1 text-base font-semibold tracking-tight"><span aria-hidden="true" className="flex h-5 items-end gap-0.5">{[8, 14, 20].map((height) => <span key={height} style={{ height }} className="w-1.5 rounded-full bg-primary" />)}</span>Tillroll</p>;
  return (
    <Desk desk={desk} className="bg-background lg:flex">
      <Theme light={["#854d0e", "#7a460c", "#faf6ef", "#241a0e", "#665844", "#f3eadc", "#ffffff", "#e9dfce"]} dark={["#96580f", "#f0bd6f", "#110d07", "#f5efe5", "#bcae98", "#2a2217", "#1a150e", "#372d1f"]} />
      <aside aria-label="Sidebar" className="sticky top-0 hidden h-dvh w-56 shrink-0 flex-col p-3 lg:flex">
        {logo}<div className="mt-3 min-h-0 flex-1 overflow-y-auto overscroll-contain"><Tree desk={desk} name="link" /></div>
        <button type="button" onClick={() => desk.go("settings")} className={`mt-2 flex cursor-pointer items-center gap-2.5 rounded-2xl bg-card p-2.5 text-left ${press} ${focusRing}`}><Mark name="Theo Lindqvist" photo={person(2)} /><span className="min-w-0"><b className="block truncate font-semibold">Theo Lindqvist</b><span className={`block truncate ${small}`}>{desk.data.settings.name}</span></span></button>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center gap-2 bg-background px-3 py-2.5 lg:px-6 lg:py-3"><span className="flex-1 lg:hidden">{logo}</span><Finder desk={desk} className="max-sm:hidden sm:w-56 lg:mr-auto" /><Reload loading={desk.loading} onClick={desk.reload} className="size-8! [&_svg]:size-3.5" /><Button size="xs" className="min-h-8 rounded-full" iconBefore={<Plus size={13} aria-hidden="true" />} onClick={() => desk.go("invoices")}>Invoice</Button></header>
        <main className="mx-auto max-w-6xl px-3 pb-24 pt-2 lg:px-6 lg:pb-6"><PageTitle desk={desk} /><PageBody desk={desk} views={{ home: <Home desk={desk} />, accounts: <Accounts desk={desk} /> }} /></main>
      </div>
      <PhoneBar desk={desk} ids={["home", "invoices", "bills", "payments"]} />
    </Desk>
  );
}
