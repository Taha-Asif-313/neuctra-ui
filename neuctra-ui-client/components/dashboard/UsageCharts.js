"use client";

import { useMemo, useState } from "react";
import { Skeleton } from "@neuctra/ui";
import Chart from "@/components/dashboard/Chart";
import Panel from "@/components/dashboard/Panel";
import { daySeries, monthSeries } from "@/lib/usage";

const RANGES = [["days", "This month"], ["months", "6 months"]];

function UsageCard({ title, unit, range, history }) {
  const points = useMemo(() => (range === "days" ? daySeries(history?.days) : monthSeries(history?.months)), [range, history]);
  const total = range === "days" ? monthSeries(history?.months).at(-1).value : points.reduce((sum, { value }) => sum + value, 0);
  const daily = points.reduce((sum, { value }) => sum + value, 0);
  const best = points.reduce((top, point) => (point.value > top.value ? point : top));
  const early = total - daily;

  return (
    <Panel aria-label={title}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-semibold">{title}</h3>
        {history && best.value > 0 && <p className="text-xs text-secondary">Most: {best.value.toLocaleString()} {range === "days" ? "on" : "in"} {best.label}</p>}
      </div>
      {!history ? (
        <Skeleton variant="rectangular" className="mt-4 h-60 rounded-xl" />
      ) : (
        <>
          <p className="mt-1 text-2xl font-semibold tracking-tight">{total.toLocaleString()} <span className="text-xs font-normal tracking-normal text-secondary">{unit}</span></p>
          {daily > 0 ? (
            <div className="mt-4"><Chart name={title} points={points} type={range === "days" ? "area" : "bar"} /></div>
          ) : (
            <p className="mt-4 grid h-50 place-items-center px-6 text-center text-xs text-secondary">
              {early > 0 ? "Daily numbers start with your next one." : "Nothing here yet. Your first one shows up as soon as you make it."}
            </p>
          )}
          {daily > 0 && early > 0 && <p className="mt-2 text-xs text-secondary">{early.toLocaleString()} more came before days were counted.</p>}
        </>
      )}
    </Panel>
  );
}

/** `history` is null while it loads and false when the server could not give it. */
export default function UsageCharts({ history, studio, initial = "days" }) {
  const [range, setRange] = useState(initial);
  return (
    <section aria-labelledby="usage-heading">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id="usage-heading" className="text-sm font-semibold">Usage</h2>
        {history !== false && (
          <div role="group" aria-label="Time range" className="flex gap-1 rounded-lg bg-muted p-1">
            {RANGES.map(([value, text]) => (
              <button key={value} type="button" aria-pressed={range === value} onClick={() => setRange(value)} className="min-h-7 rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">
                {text}
              </button>
            ))}
          </div>
        )}
      </div>
      {history === false ? (
        <Panel as="p" className="p-5 text-xs text-secondary">Usage charts are not available right now. Your totals are still correct.</Panel>
      ) : (
        <div className={`grid gap-4 ${studio ? "lg:grid-cols-2" : ""}`}>
          <UsageCard title="MCP tool calls" unit="calls" range={range} history={history?.mcp} />
          {studio && <UsageCard title="Studio credits" unit="credits used" range={range} history={history?.studio} />}
        </div>
      )}
    </section>
  );
}
