// How the mode is switched on, as you'd write it in JSX.
function modeLabel(component, { prop, value }) {
  if (value === "true") return `<${component} ${prop}>`;
  if (value === "(any)") return `<${component} ${prop}="…">`;
  if (value === "(with data)") return `<${component} ${prop}={…} data={…}>`;
  if (value.startsWith("(")) return `<${component} ${prop}={…}>`;
  return `<${component} ${prop}=${value.split("|").map((v) => `"${v}"`).join(" | ")}>`;
}

/** Props tables for each mode of a merged component, from lib/modeProps/<Component>.json (scripts/sync-mode-props.mjs). */
export default function ModeProps({ component, modes }) {
  return modes.map((mode) => (
    <div key={`${mode.prop}-${mode.value}`} className="mt-8">
      <h3 className="text-lg font-semibold mb-2 text-foreground">
        Props in <code>{modeLabel(component, mode)}</code>
      </h3>
      <p className="text-sm text-muted-foreground mb-3 max-w-3xl">
        With this mode set, {component} takes these props (the former {mode.replaces}&apos;s).
      </p>
      <div className="border border-border rounded-xl overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-card text-foreground">
            <tr>
              <th scope="col" className="text-left p-3">Prop</th>
              <th scope="col" className="text-left p-3">Type</th>
              <th scope="col" className="text-left p-3">Default</th>
              <th scope="col" className="text-left p-3">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-secondary">
            {mode.props.map((p) => (
              <tr key={p.name}>
                <td className="p-3 font-medium text-primary whitespace-nowrap">
                  {p.name}
                  {p.required && <span className="text-destructive"> *</span>}
                </td>
                <td className="p-3 font-mono text-xs text-secondary">{p.type}</td>
                <td className="p-3 text-muted-foreground whitespace-nowrap">{p.default ?? "-"}</td>
                <td className="p-3">{p.description || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  ));
}
