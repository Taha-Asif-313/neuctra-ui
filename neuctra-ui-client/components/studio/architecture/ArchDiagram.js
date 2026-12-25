"use client";

import { useId } from "react";
import { Activity, Cog, Database, Globe, HardDrive, ListOrdered, Monitor, Plug, Router, Search, Server, ShieldCheck, Zap } from "lucide-react";
import { ACCENTS } from "@/components/studio/site/options";

// A system architecture drawn from a Neuctra Studio architecture plan.
// Pure SVG with literal colours (no CSS classes or theme variables), so the same
// drawing can be saved as a standalone .svg file from the Download button.
// Keep the node types and layers in sync with neuctra-ui-server/src/studio-kinds.js.

export const LAYERS = [
  { id: "clients", label: "Clients" },
  { id: "edge", label: "Edge" },
  { id: "services", label: "Services" },
  { id: "data", label: "Data" },
  { id: "external", label: "External" },
];
export const NODE_ICONS = { client: Monitor, cdn: Globe, gateway: Router, auth: ShieldCheck, service: Server, worker: Cog, queue: ListOrdered, cache: Zap, database: Database, storage: HardDrive, search: Search, external: Plug, monitoring: Activity };

const NODE_W = 200;
const NODE_H = 64;
const COL_GAP = 96;
const ROW_GAP = 28;
const PAD = 32;
const TOP = 96; // room for the layer titles and the lanes that long edges arc through
const LANE = 76; // y of the first lane; later lanes stack above it
const INK = { text: "#0f172a", muted: "#64748b", line: "#cbd5e1", band: "#f8fafc", card: "#ffffff" };

/** Node positions and edge paths. Layers are columns left to right; nodes stack within a column. */
export function layoutArch(spec) {
  const columns = LAYERS.map((layer) => ({ ...layer, nodes: spec.nodes.filter((node) => node.layer === layer.id) })).filter((column) => column.nodes.length);
  const tallest = Math.max(1, ...columns.map((column) => column.nodes.length));
  const bodyH = tallest * NODE_H + (tallest - 1) * ROW_GAP;
  const width = PAD * 2 + columns.length * NODE_W + Math.max(0, columns.length - 1) * COL_GAP;
  const height = TOP + bodyH + PAD;
  const at = {};
  columns.forEach((column, col) => {
    const x = PAD + col * (NODE_W + COL_GAP);
    const stackH = column.nodes.length * NODE_H + (column.nodes.length - 1) * ROW_GAP;
    column.x = x;
    column.nodes.forEach((node, row) => {
      at[node.id] = { x, y: TOP + (bodyH - stackH) / 2 + row * (NODE_H + ROW_GAP), col, row };
    });
  });

  let lanes = 0;
  const edges = spec.edges
    .filter((edge) => at[edge.from] && at[edge.to])
    .map((edge) => {
      const a = at[edge.from];
      const b = at[edge.to];
      let p0;
      let p1;
      let p2;
      let p3;
      if (a.col === b.col && Math.abs(a.row - b.row) === 1) {
        // Neighbours in one column: a short straight drop.
        const down = b.y > a.y;
        p0 = [a.x + NODE_W / 2, down ? a.y + NODE_H : a.y];
        p3 = [b.x + NODE_W / 2, down ? b.y : b.y + NODE_H];
        p1 = p0;
        p2 = p3;
      } else if (a.col === b.col) {
        // Further apart in one column: bulge out to the right, clear of the nodes between.
        p0 = [a.x + NODE_W, a.y + NODE_H / 2];
        p3 = [b.x + NODE_W, b.y + NODE_H / 2];
        p1 = [p0[0] + 56, p0[1]];
        p2 = [p3[0] + 56, p3[1]];
      } else {
        const forward = b.col > a.col;
        p0 = [forward ? a.x + NODE_W : a.x, a.y + NODE_H / 2];
        p3 = [forward ? b.x : b.x + NODE_W, b.y + NODE_H / 2];
        if (Math.abs(b.col - a.col) === 1) {
          const bend = (p3[0] - p0[0]) / 2;
          p1 = [p0[0] + bend, p0[1]];
          p2 = [p3[0] - bend, p3[1]];
        } else {
          // Skipping a column: arc over the top through its own lane, so it never crosses a node.
          // Control y is chosen so the curve's midpoint lands on the lane.
          const lane = LANE - (lanes++ % 4) * 10;
          const c = (8 * lane - p0[1] - p3[1]) / 6;
          const reach = forward ? 70 : -70;
          p1 = [p0[0] + reach, c];
          p2 = [p3[0] - reach, c];
        }
      }
      // The midpoint of the cubic Bézier, for the label.
      const mid = [0, 1].map((i) => (p0[i] + 3 * p1[i] + 3 * p2[i] + p3[i]) / 8);
      return { ...edge, d: `M${p0} C${p1} ${p2} ${p3}`, mid };
    });

  return { columns, at, edges, width: Math.max(width, 480), height };
}

/** The diagram. `selected` is a node id; its edges stay bright and the rest dim. */
export default function ArchDiagram({ spec, selected, onSelect, id }) {
  const markerId = `arch-arrow-${useId().replace(/:/g, "")}`;
  const accent = ACCENTS[spec.style.accent] ?? ACCENTS.blue;
  const { columns, at, edges, width, height } = layoutArch(spec);
  const linked = (edge) => !selected || edge.from === selected || edge.to === selected;
  const nodeOn = (nodeId) => !selected || nodeId === selected || edges.some((edge) => linked(edge) && (edge.from === nodeId || edge.to === nodeId));

  if (!spec.nodes.length) return null;
  return (
    <svg id={id} xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label={`Architecture of ${spec.system.name}: ${spec.nodes.length} parts`} fontFamily="ui-sans-serif, system-ui, sans-serif" style={{ maxWidth: width, height: "auto" }}>
      <style>{`.arch-node:focus-visible>rect:first-of-type{stroke:${accent};stroke-width:3}.arch-flow{stroke-dasharray:0.1 22;stroke-linecap:round;animation:arch-flow 1.4s linear infinite}@keyframes arch-flow{to{stroke-dashoffset:-22.1}}@media (prefers-reduced-motion:reduce){.arch-flow{animation:none;display:none}}`}</style>
      <defs>
        <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={INK.muted} />
        </marker>
      </defs>
      <rect width={width} height={height} fill={INK.card} />

      {columns.map((column) => (
        <g key={column.id}>
          <rect x={column.x - 14} y={18} width={NODE_W + 28} height={height - 30} rx="16" fill={INK.band} />
          <text x={column.x} y={42} fontSize="11" fontWeight="700" letterSpacing="1.2" fill={INK.muted}>
            {column.label.toUpperCase()}
          </text>
        </g>
      ))}

      {edges.map((edge) => {
        const on = linked(edge);
        return (
          <g key={`${edge.from}>${edge.to}`} opacity={on ? 1 : 0.18}>
            <path d={edge.d} fill="none" stroke={on && selected ? accent : INK.line} strokeWidth="1.75" strokeDasharray={edge.kind === "async" ? "6 5" : undefined} markerEnd={`url(#${markerId})`} />
            {on && <path d={edge.d} fill="none" stroke={accent} strokeWidth="4" className="arch-flow" />}
            {edge.label && (
              <g transform={`translate(${edge.mid[0]} ${edge.mid[1]})`}>
                <rect x={-(edge.label.length * 3.1 + 8)} y="-9" width={edge.label.length * 6.2 + 16} height="18" rx="9" fill={INK.card} stroke={INK.line} />
                <text textAnchor="middle" y="4" fontSize="10" fill={INK.muted}>
                  {edge.label}
                </text>
              </g>
            )}
          </g>
        );
      })}

      {spec.nodes.map((node) => {
        const { x, y } = at[node.id];
        const Icon = NODE_ICONS[node.type] ?? Server;
        const isSelected = node.id === selected;
        const label = node.label.length > 22 ? `${node.label.slice(0, 21)}…` : node.label;
        const tech = node.tech.length > 26 ? `${node.tech.slice(0, 25)}…` : node.tech;
        return (
          <g
            key={node.id}
            className="arch-node"
            transform={`translate(${x} ${y})`}
            opacity={nodeOn(node.id) ? 1 : 0.35}
            role={onSelect ? "button" : undefined}
            tabIndex={onSelect ? 0 : undefined}
            aria-label={onSelect ? `${node.label}${node.tech ? `, ${node.tech}` : ""}` : undefined}
            aria-pressed={onSelect ? isSelected : undefined}
            onClick={onSelect ? () => onSelect(isSelected ? null : node.id) : undefined}
            onKeyDown={onSelect ? (event) => (event.key === "Enter" || event.key === " ") && (event.preventDefault(), onSelect(isSelected ? null : node.id)) : undefined}
            style={onSelect ? { cursor: "pointer", outline: "none" } : undefined}
          >
            <rect width={NODE_W} height={NODE_H} rx="14" fill={INK.card} stroke={isSelected ? accent : INK.line} strokeWidth={isSelected ? 2.5 : 1.25} />
            <rect x="12" y="14" width="36" height="36" rx="10" fill={accent} fillOpacity="0.12" />
            <Icon x={21} y={23} width={18} height={18} color={accent} strokeWidth={2} aria-hidden="true" />
            <text x="60" y={tech ? 29 : 37} fontSize="13" fontWeight="600" fill={INK.text}>
              {label}
            </text>
            {tech && (
              <text x="60" y="46" fontSize="11" fill={INK.muted}>
                {tech}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
