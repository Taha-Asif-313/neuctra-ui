"use client";

import React, { createContext, useContext, useMemo, ReactNode, CSSProperties } from "react";
import { cn } from "../../lib/cn";
import { DataTable, type DataTableProps } from "./DataTable";

/** Looks set on the Table or a section, read by the rows inside at any depth. */
const TableContext = createContext<{ striped?: boolean; hoverable?: boolean; bordered?: boolean }>({});

/* =========================
   Table Root
========================= */
export interface TableProps {
  /** THead/TBody sections (and any other content) rendered inside the table. */
  children: ReactNode;

  // Wrapper
  /** Classes for the outer wrapper div. */
  className?: string;
  /** Inline styles for the outer wrapper div. */
  style?: CSSProperties;

  // Table
  /** Classes for the inner <table> element. */
  tableClassName?: string;
  /** Inline styles for the inner <table> element. */
  tableStyle?: CSSProperties;

  // Behavior
  /** Wraps the table in a horizontally scrollable container for narrow screens. */
  responsive?: boolean;
  /** Alternates row background colors in the body; forwarded down to TBody/TRow. */
  striped?: boolean;
  /** Applies hover background styling to rows; forwarded down to TBody/TRow. */
  hoverable?: boolean;
  /** Adds border separators; forwarded down to THead/TBody/TRow, but not automatically to TH/TD cells. */
  bordered?: boolean;
  /** Uses smaller text in the table; does not by itself change TH/TD cell padding — set dense on individual cells for that. */
  dense?: boolean;
}

function TableBase({
  children,
  className,
  style,
  tableClassName,
  tableStyle,
  responsive = true,
  striped = false,
  hoverable = true,
  bordered = false,
  dense = false,
}: TableProps) {
  const context = useMemo(
    () => ({ striped, hoverable, bordered }),
    [striped, hoverable, bordered],
  );
  return (
    <div
      className={cn(
        "w-full rounded-2xl border bg-background text-foreground shadow-sm",
        "border-border",
        responsive && "overflow-x-auto",
        className,
      )}
      style={style}
    >
      <table
        className={cn(
          "w-full border-collapse",
          dense ? "text-xs" : "text-sm",
          tableClassName,
        )}
        style={{
          borderSpacing: 0,
          ...tableStyle,
        }}
      >
        <TableContext.Provider value={context}>{children}</TableContext.Provider>
      </table>
    </div>
  );
}

/**
 * Composable table (children with THead/TBody/TRow/TH/TD). Pass `columns` and
 * `data` instead of children to get the data-driven table (sorting, selection,
 * loading, pagination) formerly exported as `DataTable`.
 */
export function Table(props: TableProps): React.ReactElement;
export function Table<T = Record<string, unknown>>(props: DataTableProps<T>): React.ReactElement;
export function Table(props: TableProps | DataTableProps<any>) {
  if ("columns" in props && props.columns) return <DataTable {...props} />;
  return <TableBase {...(props as TableProps)} />;
}

/* =========================
   Head
========================= */
export interface TableSectionProps
  extends React.HTMLAttributes<HTMLTableSectionElement> {
  /** Rows (or other content) rendered inside this section. */
  children?: ReactNode;
  /** Classes for the section element (thead/tbody). */
  className?: string;
  /** Inline styles for the section element (thead/tbody). */
  style?: CSSProperties;

  /** Alternating row backgrounds. TBody defaults to the Table's value; not read by THead. */
  striped?: boolean;
  /** Row hover styling. TBody defaults to the Table's value; not read by THead. */
  hoverable?: boolean;
  /** Row borders. Defaults to the Table's value. */
  bordered?: boolean;
  /** Accepted for API symmetry with Table/TH/TD; not read by THead or TBody themselves. */
  dense?: boolean;
}

export function THead({
  children,
  className,
  striped: _striped,
  hoverable: _hoverable,
  bordered,
  dense: _dense,
  ...rest
}: TableSectionProps) {
  const table = useContext(TableContext);
  const rowBorders = bordered ?? table.bordered;
  const context = useMemo(() => ({ bordered: rowBorders }), [rowBorders]);
  return (
    <thead className={cn("bg-accent text-foreground", className)} {...rest}>
      <TableContext.Provider value={context}>{children}</TableContext.Provider>
    </thead>
  );
}

/* =========================
   Body
========================= */
export function TBody({
  children,
  className,
  striped,
  hoverable,
  bordered,
  dense: _dense,
  ...rest
}: TableSectionProps) {
  const table = useContext(TableContext);
  const stripes = striped ?? table.striped;
  const hover = hoverable ?? table.hoverable;
  const borders = bordered ?? table.bordered;
  const context = useMemo(
    () => ({ striped: stripes, hoverable: hover, bordered: borders }),
    [stripes, hover, borders],
  );
  return (
    <tbody className={cn("bg-background", className)} {...rest}>
      <TableContext.Provider value={context}>{children}</TableContext.Provider>
    </tbody>
  );
}

/* =========================
   Row
========================= */
export interface TRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  /** Cells rendered inside the row. */
  children?: ReactNode;
  /** Classes for the row. */
  className?: string;
  /** Inline styles for the row. */
  style?: CSSProperties;
  /** Alternating background for this row; defaults to the section's value. */
  striped?: boolean;
  /** Hover styling for this row; defaults to the section's value. */
  hoverable?: boolean;
  /** Bottom border for this row; defaults to the section's value. */
  bordered?: boolean;
  /** Accepted for API symmetry with Table/TH/TD; not read by TRow. */
  dense?: boolean;
  /** Click handler for the row; it also makes the row focusable, with Enter and Space as a click. */
  onClick?: React.MouseEventHandler<HTMLTableRowElement>;
  /** Row index that decides which rows get the striped background (even indexes). Defaults to the row's position in its section. */
  index?: number;
}

export function TRow({
  children,
  className,
  onClick,
  onKeyDown,
  striped,
  hoverable,
  bordered,
  dense: _dense,
  index,
  ...rest
}: TRowProps) {
  const section = useContext(TableContext);
  return (
    <tr
      onClick={onClick}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!onClick || event.defaultPrevented || event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          event.currentTarget.click();
        }
      }}
      className={cn(
        "transition-all duration-200",
        (bordered ?? section.bordered) && "border-b border-border",
        // :where() keeps the stripe as weak as a plain class, so hover and className win.
        (striped ?? section.striped) &&
          (index === undefined
            ? "[:where(&:nth-child(odd))]:bg-accent/30"
            : index % 2 === 0 && "bg-accent/30"),
        (hoverable ?? section.hoverable) && "hover:bg-accent/60",
        onClick &&
          "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
        className,
      )}
      {...rest}
    >
      {children}
    </tr>
  );
}

/* =========================
   Header Cell
========================= */
export interface TableCellProps
  extends React.ThHTMLAttributes<HTMLTableCellElement> {
  /** Cell content. */
  children?: ReactNode;
  /** Classes for the cell element. */
  className?: string;
  /** Inline styles for the cell element. */
  style?: CSSProperties;

  /** Adds a bottom border to the cell. Read by TH; not read by TD. */
  bordered?: boolean;
  /** Uses smaller cell padding for a compact layout. Must be set per cell: it is not cascaded automatically from Table's own dense prop. */
  dense?: boolean;
}

export function TH({ children, className, bordered, dense, ...rest }: TableCellProps) {
  return (
    <th
      className={cn(
        "text-left font-medium text-foreground",
        dense ? "px-3 py-2" : "px-5 py-3",
        bordered && "border-b border-border",
        className,
      )}
      {...rest}
    >
      {children}
    </th>
  );
}

/* =========================
   Data Cell
========================= */
export function TD({ children, className, bordered: _bordered, dense, ...rest }: TableCellProps) {
  return (
    <td
      className={cn(
        "text-accent-foreground",
        dense ? "px-3 py-2" : "px-5 py-3",
        className,
      )}
      {...rest}
    >
      {children}
    </td>
  );
}

// Table's parts: <Table.Head>, <Table.Body>, <Table.Row>, <Table.Th>, <Table.Td>.
Table.Head = THead;
Table.Body = TBody;
Table.Row = TRow;
Table.Th = TH;
Table.Td = TD;
