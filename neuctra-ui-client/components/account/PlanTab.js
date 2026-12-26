import { Badge } from "@neuctra/ui";
import { Check } from "lucide-react";
import { PLANS } from "@/lib/plans";
import Panel from "@/components/dashboard/Panel";
import ProgressLine from "@/components/dashboard/ProgressLine";
import UsageCharts from "@/components/dashboard/UsageCharts";
import { Spotlight } from "@/components/ui/spotlight";
import { hasStudio, MAX_KEYS, MAX_SITES } from "@/lib/limits";
import { monthProgress } from "@/lib/usage";

const OWNER = { name: "Owner", price: "", period: "", summary: "Everything unlocked, with no monthly limits." };

// A badge on a card already filled with the brand colour.
const INVERTED = "bg-primary-foreground text-primary";

export default function PlanTab({ account, credits, keys, sites, history }) {
  const { user, plan, usage } = account;
  const current = plan.id === "owner" ? OWNER : PLANS.find((item) => item.id === plan.id) || PLANS[0];
  const month = monthProgress();

  return (
    <div className="dash-enter space-y-4">
      <section aria-labelledby="current-plan" className="relative grid gap-6 overflow-hidden rounded-2xl bg-primary p-5 text-primary-foreground lg:grid-cols-[1fr_1.6fr] lg:items-center lg:gap-10">
        <Spotlight color="var(--primary-foreground)" />
        <div>
          <div className="flex items-center gap-3">
            <h2 id="current-plan" className="text-xs font-medium">Current plan</h2>
            <Badge text={plan.id === "free" ? "Free" : "Active"} size="sm" className={INVERTED} />
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight">
            {current.name} {current.price && <span className="text-xs font-normal tracking-normal">{current.price} {current.period}</span>}
          </p>
          <p className="mt-1 max-w-md text-xs leading-5">{current.summary}</p>
        </div>
        <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          <ProgressLine inverted label="MCP tool calls" used={usage.used} limit={usage.limit} />
          <ProgressLine inverted label="Studio credits" used={credits.used} limit={credits.limit} />
          {hasStudio(plan) && <ProgressLine inverted label="Projects" used={sites?.length || 0} limit={MAX_SITES} />}
          <ProgressLine inverted label="API keys" used={keys?.length || 0} limit={MAX_KEYS} />
          <div className="sm:col-span-2">
            <ProgressLine inverted label="This month" used={month.day} limit={month.days} value={`Resets in ${month.left} day${month.left === 1 ? "" : "s"}`} />
          </div>
        </div>
      </section>

      <UsageCharts history={history} studio={hasStudio(plan)} initial="months" />

      <Panel aria-labelledby="profile-heading">
        <h2 id="profile-heading" className="text-sm font-semibold">Account</h2>
        <dl className="mt-4 grid gap-4 text-xs sm:grid-cols-[1fr_1.6fr_1fr]">
          <div className="min-w-0">
            <dt className="text-secondary">Name</dt>
            <dd className="mt-1 break-words font-medium">{user.name}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-secondary">Email</dt>
            <dd className="mt-1 flex flex-wrap items-center gap-2 font-medium">
              <span className="break-all">{user.email}</span>
              <Badge text={user.isVerified ? "Verified" : "Not verified"} variant={user.isVerified ? "solid" : "outline"} size="sm" />
            </dd>
          </div>
          <div>
            <dt className="text-secondary">Pro sections</dt>
            <dd className="mt-1 font-medium">{plan.proSections ? "Unlocked" : "Locked"}</dd>
          </div>
        </dl>
      </Panel>

      {plan.id !== "owner" && (
        <section aria-labelledby="plans-heading" className="pt-2">
          <h2 id="plans-heading" className="text-sm font-semibold">Plans</h2>
          <ul className="mt-3 grid gap-4 md:grid-cols-3">
            {PLANS.map((item) => {
              const isCurrent = item.id === plan.id;
              return (
                <li key={item.id} className={`relative flex flex-col overflow-hidden rounded-2xl border p-5 ${isCurrent ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>
                  <Spotlight color={isCurrent ? "var(--primary-foreground)" : undefined} />
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold">{item.name}</h3>
                    {isCurrent && <Badge text="Your plan" size="sm" className={INVERTED} />}
                  </div>
                  <p className="mt-2 text-xl font-semibold">
                    {item.price} <span className={`text-xs font-normal ${isCurrent ? "" : "text-secondary"}`}>{item.period}</span>
                  </p>
                  <ul className="mt-4 flex-1 space-y-2 text-xs">
                    {item.features.map((feature) => (
                      <li key={feature} className="flex gap-2">
                        <Check size={14} aria-hidden="true" className={`mt-0.5 shrink-0 ${isCurrent ? "" : "text-primary"}`} />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  {!isCurrent && item.id !== "free" && (
                    <a href={item.cta.href} className={`mt-5 inline-flex min-h-9 items-center justify-center rounded-md px-3 text-xs font-semibold transition-colors ${item.featured ? "bg-primary text-primary-foreground hover:bg-primary/90" : "border border-border hover:bg-muted"}`}>
                      {item.cta.label}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-xs text-secondary">Online payment is coming. For now, upgrades are set up by email.</p>
        </section>
      )}
    </div>
  );
}
