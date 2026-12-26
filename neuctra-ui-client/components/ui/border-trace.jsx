/** Aceternity Moving Border as one crisp line: runs around its parent, which needs `relative`. `radius` is the parent's corner in px. */
export function BorderTrace({ radius = 16 }) {
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible">
      <rect x="0" y="0" rx={radius} pathLength="1" style={{ width: "100%", height: "100%" }} className="nx-comet fill-none stroke-primary stroke-2" />
    </svg>
  );
}
