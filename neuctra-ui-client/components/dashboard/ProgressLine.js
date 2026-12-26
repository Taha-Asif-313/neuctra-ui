import { Progress } from "@neuctra/ui";
import { formatLimit, isUnlimited } from "@/lib/limits";

/** "Studio credits  12 / 50" over a line. Unlimited values have nothing to fill, so they show no line. */
export default function ProgressLine({ label, used, limit, value, inverted = false }) {
  return (
    <div className="text-xs">
      <div className="flex justify-between gap-3">
        <span>{label}</span>
        <span className="font-medium tabular-nums">{value ?? `${used.toLocaleString()} / ${formatLimit(limit)}`}</span>
      </div>
      {!isUnlimited(limit) && (
        <Progress
          className="mt-2"
          value={used}
          max={limit || 1}
          label={`${label}: ${used} of ${limit}`}
          colorClassName={inverted ? "bg-primary-foreground" : "bg-primary"}
          trackClassName={`h-1.5 ${inverted ? "bg-primary-foreground/30" : "bg-border"}`}
          fillClassName="dash-grow"
        />
      )}
    </div>
  );
}
