"use client";

import React from "react";
import { cn } from "../../lib/cn";
import { toneText } from "../../lib/tone";

type HTMLElementTag = keyof HTMLElementTagNameMap;

export type TextProps<T extends HTMLElementTag = "span"> = {
  /** Element/tag to render (e.g. "p", "span", "h1", "a"). Defaults to "p". */
  as?: T;
  /** Content rendered inside the element. */
  children: React.ReactNode;

  /** CSS text-transform to apply. */
  transform?: "uppercase" | "lowercase" | "capitalize";

  /** Renders the text in italics. */
  italic?: boolean;
  /** Adds an underline decoration. */
  underline?: boolean;
  /** Adds a line-through (strikethrough) decoration. */
  strikethrough?: boolean;
  /** Truncates overflowing text to a single line with an ellipsis. */
  truncate?: boolean;

  /** Named theme color, or any custom Tailwind/CSS class string. Defaults to "primary" for links and "default" for the rest. */
  color?: "default" | "muted" | "primary" | string;

  /** Additional classes merged onto the rendered element. */
  className?: string;
} & Omit<React.ComponentPropsWithoutRef<T>, "className">;

/* ------------------ MAPS ------------------ */

const transformMap = {
  uppercase: "uppercase",
  lowercase: "lowercase",
  capitalize: "capitalize",
};

const colorMap: Record<string, string> = {
  default: "text-foreground",
  primary: toneText.primary,
  muted: "text-muted-foreground",
};

/* ------------------ COMPONENT ------------------ */

export function Text<T extends HTMLElementTag = "span">({
  as,
  children,
  transform,
  italic,
  underline,
  strikethrough,
  truncate,
  color,
  className,
  ...rest
}: TextProps<T>) {
  const Element = (as || "p") as any;
  const isAnchor = Element === "a";

  return (
    <Element
      className={cn(
        transform && transformMap[transform],

        italic && "italic",
        underline && "underline",
        strikethrough && "line-through",

        truncate && "truncate",

        isAnchor && "hover:opacity-80 underline",

        color ? colorMap[color] || color : colorMap[isAnchor ? "primary" : "default"],

        className,
      )}
      {...(isAnchor && { rel: "noopener noreferrer" })}
      {...rest}
    >
      {children}
    </Element>
  );
}

export default Text;