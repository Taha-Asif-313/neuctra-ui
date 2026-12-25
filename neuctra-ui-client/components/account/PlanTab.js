import { Badge, Progress } from "@neuctra/ui";
import { Check } from "lucide-react";
import { PLANS } from "@/lib/plans";
import { formatLimit, isUnlimited } from "@/lib/limits";

const OWNER = { name: "Owner", price: "", period: "", summary: "Everything unlocked, with no monthly limits." };

function Meter({ label, used, limit }) {
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span className="text-secondary">{label}</span>
        <span className="tabular-nums">
          {used.toLocaleString()} / {formatLimit(limit)}
        </span>
      </div>
      {!isUnlimited(limit) && (
        <div className="mt-2">
          <Progress value={used} max={limit || 1} label={`${label}: ${used} of ${limit} used`} />
        </div>
      )}
    </div>
  );
}

export default function PlanTab({ account, credits }) {
  const { user, plan, usage } = account;
  const current = plan.id === "owner" ? OWNER : PLANS.find((item) => item.id === plan.id) || PLANS[0];

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="current-plan" className="relative overflow-hidden rounded-2xl border border-primary/40 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="current-plan" className="text-sm font-medium text-secondary">Current plan</h2>
            <Badge text={plan.id === "free" ? "Free" : "Active"} variant={plan.id === "free" ? "soft" : "solid"} />
          </div>
          <p className="mt-3 text-4xl font-semibold tracking-tight">
            {current.name} <span className="text-lg font-normal text-secondary">{current.price} {current.period}</span>
          </p>
          <p className="mt-2 max-w-md text-sm leading-6 text-secondary">{current.summary}</p>
          <div className="mt-8 space-y-5">
            <Meter label="Hosted MCP tool calls" used={usage.used} limit={usage.limit} />
            <Meter label="Studio credits" used={credits.used} limit={credits.limit} />
          </div>
        </section>

        <section aria-labelledby="profile-heading" className="rounded-2xl border border-border p-6 sm:p-8">
          <h2 id="profile-heading" className="text-sm font-medium text-secondary">Account</h2>
          <dl className="mt-4 space-y-4 text-sm">
            <div>
              <dt className="text-secondary">Name</dt>
              <dd className="mt-0.5 font-medium">{user.name}</dd>
            </div>
            <div>
              <dt className="text-secondary">Email</dt>
              <dd className="mt-0.5 flex flex-wrap items-center gap-2 font-medium">
                <span className="break-all">{user.email}</span>
                <Badge text={user.isVerified ? "Verified" : "Not verified"} variant={user.isVerified ? "soft" : "outline"} size="sm" />
              </dd>
            </div>
            <div>
              <dt className="text-secondary">Pro sections</dt>
              <dd className="mt-0.5 font-medium">{plan.proSections ? "Unlocked" : "Locked"}</dd>
            </div>
          </dl>
        </section>
      </div>

      {plan.id !== "owner" && (
        <section aria-labelledby="plans-heading">
          <h2 id="plans-heading" className="text-lg font-semibold tracking-tight">Plans</h2>
          <ul className="mt-4 grid gap-5 md:grid-cols-3">
            {PLANS.map((item) => {
              const isCurrent = item.id === plan.id;
              return (
                <li key={item.id} className={`flex flex-col rounded-2xl border p-6 ${isCurrent ? "border-primary ring-1 ring-primary" : "border-border"}`}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">{item.name}</h3>
                    {isCurrent && <Badge text="Your plan" variant="soft" size="sm" />}
                  </div>
                  <p className="mt-2 text-2xl font-semibold">
                    {item.price} <span className="text-sm font-normal text-secondary">{item.period}</span>
                  </p>
                  <ul className="mt-4 flex-1 space-y-2 text-sm">
                    {item.features.map((feature) => (
                      <li key={feature} className="flex gap-2">
                        <Check size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  {!isCurrent && item.id !== "free" && (
                    <a href={item.cta.href} className={`mt-6 inline-flex min-h-10 items-center justify-center rounded-md px-4 text-sm font-semibold transition-colors ${item.featured ? "bg-primary text-primary-foreground hover:bg-primary/90" : "border border-border hover:bg-foreground/5"}`}>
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
