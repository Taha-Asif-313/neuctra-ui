import { Progress } from "@neuctra/ui";

/** A progress bar with its name written above it. */
export function NamedProgress({ label, value }) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-foreground">{label}</p>
      <Progress label={label} value={value} showValue />
    </div>
  );
}

/** Heading shared by the motion demos. */
export function Heading({ title, intro }) {
  return (
    <div className="max-w-2xl">
      <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{title}</h2>
      {intro && <p className="mt-4 text-base leading-7 text-secondary">{intro}</p>}
    </div>
  );
}
