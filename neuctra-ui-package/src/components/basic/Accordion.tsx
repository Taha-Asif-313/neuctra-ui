"use client";

import React, { useEffect, useState, useId, memo, ReactNode, CSSProperties } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "../../lib/cn";

/* ---------------- Types ---------------- */
export interface AccordionItem {
  /** Stable id. Set it when items can be added, removed or reordered, so the open state stays with its item. */
  id?: string;
  /** Header content for the item, shown next to the expand/collapse icon. */
  title: string | ReactNode;
  /** Body content revealed when the item is open. */
  content: ReactNode;
}

export interface AccordionProps {
  /** The accordion items to render, in order. */
  items: AccordionItem[];

  /** When true, multiple items can stay open at once; when false (default), opening an item closes any other open item. */
  allowMultiple?: boolean;
  /** Indexes of items that start open; without `allowMultiple` only the first one counts. */
  defaultOpen?: number[];

  /* Root */
  /** Classes for the root wrapper element. */
  className?: string;
  /** Inline styles for the root wrapper element. */
  style?: CSSProperties;

  /* Item */
  /** Classes for each item's outer container. */
  itemClassName?: string;
  /** Inline styles for each item's outer container. */
  itemStyle?: CSSProperties;

  /* Header */
  /** Classes for each item's clickable header button. */
  headerClassName?: string;
  /** Inline styles for each item's clickable header button — applied unconditionally, not only on hover. */
  headerStyle?: CSSProperties;

  /* Title */
  /** Classes for the title text span inside the header. */
  titleClassName?: string;
  /** Inline styles for the title text span inside the header. */
  titleStyle?: CSSProperties;

  /* Icon */
  /** Classes for the expand/collapse icon wrapper. */
  iconClassName?: string;
  /** Inline styles for the expand/collapse icon wrapper. */
  iconStyle?: CSSProperties;

  /* Content wrapper */
  /** Classes for the collapsible grid wrapper around the content. */
  contentWrapperClassName?: string;
  /** Inline styles for the collapsible grid wrapper around the content. */
  contentWrapperStyle?: CSSProperties;

  /* Content */
  /** Classes for the inner content container. */
  contentClassName?: string;
  /** Inline styles for the inner content container. */
  contentStyle?: CSSProperties;

  /* Hover (optional override) */
  /** Extra classes merged onto the header last, so they can override the built-in hover styling; note they apply at rest too, not only on hover. */
  hoverClassName?: string;
  /** Extra inline styles merged onto the header; since inline styles can't express :hover, these apply unconditionally. Prefer hoverClassName. */
  hoverStyle?: CSSProperties;

  /* Defaults (fallback design system) */
  /** Border color (any CSS color) of each item; no border by default. */
  borderColor?: string;
  /** Corner radius of each item: pixels, or any CSS length. */
  radius?: string | number;
  /** CSS `box-shadow` of each item. */
  shadow?: string;

  /* Motion */
  /** Duration in milliseconds of the expand/collapse grid-row transition. */
  duration?: number;

  /* Icon */
  /** Custom icon shown when an item is open; defaults to a ChevronUp. */
  iconOpen?: ReactNode;
  /** Custom icon shown when an item is closed; defaults to a ChevronDown. */
  iconClose?: ReactNode;

  /* Render override */
  /** Fully custom renderer for each item, replacing the default header/content markup. Receives the item, its index, open state, and a toggle callback. */
  renderItem?: (params: {
    item: AccordionItem;
    index: number;
    open: boolean;
    toggle: () => void;
  }) => ReactNode;
}

// React 18 only knows `inert` as a plain attribute.
const INERT = (parseInt(React.version) >= 19 ? true : "") as true;

/* ---------------- Component ---------------- */
export const Accordion: React.FC<AccordionProps> = memo(
  ({
    items,
    allowMultiple = false,
    defaultOpen = [],

    className,
    style,

    itemClassName,
    itemStyle,

    headerClassName,
    headerStyle,

    titleClassName,
    titleStyle,

    iconClassName,
    iconStyle,

    contentWrapperClassName,
    contentWrapperStyle,

    contentClassName,
    contentStyle,

    hoverClassName,
    hoverStyle,

    borderColor,
    radius,
    shadow,

    duration = 300,

    iconOpen,
    iconClose,

    renderItem,
  }) => {
    const keyOf = (index: number) => items[index]?.id ?? index;
    const [openKeys, setOpenKeys] = useState<(string | number)[]>(() =>
      (allowMultiple ? defaultOpen : defaultOpen.slice(0, 1)).map(keyOf),
    );
    // Panels done opening: these stop clipping, so menus inside can stick out.
    const [settledKeys, setSettledKeys] = useState(openKeys);
    const accordionId = useId();

    useEffect(() => {
      const timer = setTimeout(() => setSettledKeys(openKeys), duration);
      return () => clearTimeout(timer);
    }, [openKeys, duration]);

    const toggle = (key: string | number) => {
      setOpenKeys((prev) =>
        prev.includes(key)
          ? prev.filter((k) => k !== key)
          : allowMultiple
            ? [...prev, key]
            : [key],
      );
    };

    return (
      <div
        className={cn("w-full space-y-2 text-foreground", className)}
        style={style}
      >
        {items.map((item, index) => {
          const key = keyOf(index);
          const open = openKeys.includes(key);
          const clip = !(open && settledKeys.includes(key)) && "overflow-hidden";

          if (renderItem) {
            return (
              <React.Fragment key={key}>
                {renderItem({
                  item,
                  index,
                  open,
                  toggle: () => toggle(key),
                })}
              </React.Fragment>
            );
          }

          return (
            <div
              key={key}
              className={cn(
                "transition-all bg-accent text-foreground",
                "rounded-md",
                clip,
                itemClassName,
              )}
              style={{
                border: borderColor && `1px solid ${borderColor}`,
                borderRadius: radius,
                boxShadow: shadow,
                ...itemStyle,
              }}
            >
              {/* Header */}
              <button
                type="button"
                id={`${accordionId}-trigger-${index}`}
                aria-expanded={open}
                aria-controls={`${accordionId}-panel-${index}`}
                onClick={() => toggle(key)}
                className={cn(
                  "w-full flex items-center justify-between",
                  "rounded-t-[inherit] px-4 py-3.5 text-left transition-colors",
                  // The item wrapper is already bg-accent, so hover:bg-accent
                  // was a guaranteed no-op — there was no hover feedback at all.
                  "hover:bg-accent-foreground/5",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                  headerClassName,
                  // hoverClassName is merged last so it can actually win, but
                  // note it applies at rest too — see the note on hoverStyle.
                  hoverClassName,
                )}
                style={{
                  // hoverStyle is an inline style and so cannot express :hover;
                  // it has always applied unconditionally. Kept for
                  // compatibility, but prefer hoverClassName.
                  ...headerStyle,
                  ...hoverStyle,
                }}
              >
                <span
                  className={cn("text-sm text-foreground", titleClassName)}
                  style={titleStyle}
                >
                  {item.title}
                </span>

                <span
                  aria-hidden="true"
                  className={cn("text-muted-foreground", iconClassName)}
                  style={iconStyle}
                >
                  {open
                    ? iconOpen || <ChevronUp size={18} />
                    : iconClose || <ChevronDown size={18} />}
                </span>
              </button>

              {/* Content Wrapper.
                  Uses a grid-rows 0fr→1fr transition instead of measuring
                  scrollHeight. The old approach had two sources of truth (an
                  effect writing el.style.maxHeight and a render reading the ref)
                  which fought each other: defaultOpen items rendered collapsed,
                  and any unrelated re-render snapped open panels shut. */}
              <div
                id={`${accordionId}-panel-${index}`}
                role="region"
                aria-labelledby={`${accordionId}-trigger-${index}`}
                className={cn(
                  "grid rounded-b-[inherit]",
                  clip,
                  open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                  contentWrapperClassName,
                )}
                style={{
                  transition: `grid-template-rows ${duration}ms ease`,
                  ...contentWrapperStyle,
                }}
              >
                {/* min-h-0 lets the grid row actually collapse to 0fr. */}
                <div className={cn("min-h-0 min-w-0 rounded-b-[inherit]", clip)}>
                  {/* Content — `inert` while collapsed so its links and buttons
                      don't stay in the tab order behind a 0-height box. */}
                  <div
                    inert={open ? undefined : INERT}
                    className={cn(
                      "rounded-b-[inherit] px-4 py-3.5 text-sm border-t border-border text-accent-foreground bg-background",
                      contentClassName,
                    )}
                    style={contentStyle}
                  >
                    {item.content}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  },
);

Accordion.displayName = "Accordion";
