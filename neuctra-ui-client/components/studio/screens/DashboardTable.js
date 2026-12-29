"use client";

import { useState } from "react";
import { Avatar, Badge, BulkActionBar, Button, DataTable, Input, ToggleGroup } from "@neuctra/ui";
import { Download, Plus, Search, Send } from "lucide-react";

const ROWS = [
  { id: "INV-311", customer: "Form Studio", due: "2026-05-02", amount: 1840, status: "Late" },
  { id: "INV-312", customer: "Ekberg Cycles", due: "2026-05-14", amount: 420, status: "Sent" },
  { id: "INV-313", customer: "Alder Clinic", due: "2026-05-16", amount: 2960, status: "Paid" },
  { id: "INV-314", customer: "Olive & Ember", due: "2026-05-21", amount: 760, status: "Sent" },
  { id: "INV-315", customer: "Northfold", due: "2026-05-28", amount: 5100, status: "Draft" },
  { id: "INV-316", customer: "Hearth & Pine", due: "2026-06-01", amount: 1275, status: "Paid" },
];
const LOOK = { Late: "solid", Sent: "soft", Paid: "outline", Draft: "outline" };
const COLUMNS = [
  { key: "id", header: "Invoice", cell: (row) => <span className="font-medium text-foreground">{row.id}</span> },
  { key: "customer", header: "Customer", sortable: true },
  { key: "due", header: "Due", sortable: true },
  { key: "status", header: "Status", cell: (row) => <Badge text={row.status} variant={LOOK[row.status]} className={row.status === "Late" ? "border-destructive bg-destructive text-destructive-foreground" : ""} /> },
  { key: "amount", header: "Amount", sortable: true, align: "right", cell: (row) => <span className="tabular-nums">${row.amount.toLocaleString("en-US")}</span> },
];

export default function DashboardTable() {
  const [status, setStatus] = useState("All");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState([]);
  const rows = ROWS.filter((row) => (status === "All" || row.status === status) && `${row.id} ${row.customer}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-5">
          <span className="font-bold text-foreground">Ledgerly</span>
          <nav aria-label="Main" className="hidden gap-1 text-sm sm:flex">{["Invoices", "Customers", "Reports"].map((item, i) => <a key={item} href={`#${item}`} aria-current={i ? undefined : "page"} className="rounded-md px-3 py-2 text-secondary hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:text-foreground">{item}</a>)}</nav>
          <Avatar fallback="SA" size="sm" alt="Your account" className="ml-auto" />
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-5 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><h1 className="text-2xl font-semibold tracking-tight text-foreground">Invoices</h1><p className="mt-1 text-sm text-secondary">$1,840 is late, from one customer.</p></div>
          <div className="flex gap-2"><Button variant="outline" iconBefore={<Download size={16} />}>Export</Button><Button iconBefore={<Plus size={16} />}>New invoice</Button></div>
        </div>
        <div className="my-6 flex flex-wrap items-center justify-between gap-3">
          <div className="max-w-full overflow-x-auto"><ToggleGroup size="sm" value={status} onChange={(value) => value && setStatus(value)} options={["All", "Late", "Sent", "Paid", "Draft"].map((value) => ({ value, label: value }))} /></div>
          <div className="w-full sm:w-64"><Input type="search" size="sm" aria-label="Search invoices" placeholder="Search invoices" prefixIcon={Search} value={query} onChange={(event) => setQuery(event.target.value)} /></div>
        </div>
        <DataTable columns={COLUMNS} data={rows} getRowId={(row) => row.id} getRowLabel={(row) => row.id} selectable selectedIds={selected} onSelectedIdsChange={setSelected} defaultSort={{ key: "due", direction: "asc" }} caption="Invoices" />
        <BulkActionBar count={selected.length} onClear={() => setSelected([])} actions={[{ id: "send", label: "Send reminder", icon: <Send size={16} />, onClick: () => setSelected([]) }]} />
      </main>
    </div>
  );
}
