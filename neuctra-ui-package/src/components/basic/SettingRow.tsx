"use client";

import React, { cloneElement, forwardRef, isValidElement, useId } from "react";

import { cn } from "../../lib/cn";
import { iconBoxClass, type IconVariant } from "../../lib/iconBox";
import { toneText } from "../../lib/tone";
import { Checkbox } from "./Checkbox";
import { Switch } from "./Switch";

export interface SettingRowProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Primary label for the setting. */
  label: React.ReactNode;
  /** Optional helper text beneath the label. */
  description?: React.ReactNode;
  /** The interactive control, e.g. a Switch or Select. */
  control: React.ReactNode;
  /** Id of the control, linked to the label with `htmlFor`. Not needed for a Switch or Checkbox. When omitted for anything else, the control is wrapped in a group labelled by the row. */
  htmlFor?: string;
  /** Optional leading icon shown before the label. */
  icon?: React.ReactNode;
  /** Icon style: "plain" (icon only), "soft" (tinted box) or "solid" (filled box in the theme colour). */
  iconVariant?: IconVariant;
  /** Dims the row and disables the controls in it. */
  disabled?: boolean;
  /** Draws a bottom border, removed automatically on the last row. */
  divider?: boolean;
  /** Vertical rhythm and text size of the row. */
  size?: "sm" | "md" | "lg";
  /** Stacks the control under the text on narrow screens instead of keeping it on the right. */
  stackOnMobile?: boolean;
  /** Additional classes for the row root. */
  className?: string;
  /** Inline styles for the row root. */
  style?: React.CSSProperties;
  /** Additional classes for the leading icon wrapper. */
  iconClassName?: string;
  /** Additional classes for the label. */
  labelClassName?: string;
  /** Additional classes for the description. */
  descriptionClassName?: string;
  /** Additional classes for the control wrapper. */
  controlClassName?: string;
}

const sizeConfig = {
  sm: { root: "py-2.5 gap-4", stackGap: "gap-2.5 sm:gap-4", stackIndent: "pl-11 sm:pl-0", label: "text-sm", desc: "text-xs", icon: "h-8 w-8 [&_svg]:h-4 [&_svg]:w-4", box: "size-8 [&_svg]:size-4" },
  md: { root: "py-3.5 gap-6", stackGap: "gap-3 sm:gap-6", stackIndent: "pl-12 sm:pl-0", label: "text-sm", desc: "text-xs", icon: "h-9 w-9 [&_svg]:h-4 [&_svg]:w-4", box: "" },
  lg: { root: "py-4 gap-6", stackGap: "gap-3 sm:gap-6", stackIndent: "pl-13 sm:pl-0", label: "text-base", desc: "text-sm", icon: "h-10 w-10 [&_svg]:h-5 [&_svg]:w-5", box: "size-10 [&_svg]:size-5" },
} as const;

/** The control as one switch or checkbox, which the row's label can point at. */
const asToggle = (control: React.ReactNode) =>
  isValidElement<{ id?: string; mode?: string; appearance?: string }>(control) &&
  (control.type === Switch || control.type === Checkbox) &&
  control.props.mode !== "group" &&
  control.props.appearance !== "button"
    ? control
    : null;

export const SettingRow = forwardRef<HTMLDivElement, SettingRowProps>(
  function SettingRow(
    {
      label,
      description,
      control,
      htmlFor: htmlForProp,
      icon,
      iconVariant,
      disabled = false,
      divider = false,
      size = "md",
      stackOnMobile = false,
      className,
      style,
      iconClassName,
      labelClassName,
      descriptionClassName,
      controlClassName,
      ...rest
    },
    ref,
  ) {
    const baseId = useId();
    const labelId = `${baseId}-label`;
    const descriptionId = `${baseId}-description`;
    const toggle = asToggle(control);
    const toggleId = toggle?.props.id ?? htmlForProp ?? `${baseId}-control`;
    const htmlFor = htmlForProp ?? (toggle ? toggleId : undefined);
    const s = sizeConfig[size] ?? sizeConfig.md;

    const labelClasses = cn(
      "block font-medium text-foreground",
      s.label,
      labelClassName,
    );

    return (
      <div
        ref={ref}
        aria-disabled={disabled || undefined}
        className={cn(
          "flex w-full justify-between",
          stackOnMobile
            ? "flex-col items-start sm:flex-row sm:items-center"
            : "items-center",
          s.root,
          // Stacked rows need a tighter vertical gap than the side-by-side one.
          stackOnMobile && s.stackGap,
          divider && "border-b border-border last:border-b-0",
          disabled && "cursor-not-allowed opacity-50",
          className,
        )}
        style={style}
        {...rest}
      >
        <div className="flex min-w-0 flex-1 items-start gap-3">
          {icon && (
            <span
              aria-hidden="true"
              className={
                iconVariant
                  ? iconBoxClass(iconVariant, {
                      size: "md",
                      // keep the row's box size so stackOnMobile's indent still lines up
                      className: cn(iconVariant === "plain" ? cn("justify-center", s.icon) : s.box, iconClassName),
                    })
                  : cn(
                      "flex shrink-0 items-center justify-center rounded-lg bg-primary/10",
                      toneText.primary,
                      s.icon,
                      iconClassName,
                    )
              }
            >
              {icon}
            </span>
          )}
          <div className="min-w-0 space-y-1">
            {htmlFor ? (
              <label id={labelId} htmlFor={htmlFor} className={labelClasses}>
                {label}
              </label>
            ) : (
              <span id={labelId} className={labelClasses}>
                {label}
              </span>
            )}
            {description && (
              <p
                id={descriptionId}
                className={cn(
                  "text-muted-foreground",
                  s.desc,
                  descriptionClassName,
                )}
              >
                {description}
              </p>
            )}
          </div>
        </div>
        <div
          // Without a `htmlFor` target the control has no programmatic
          // label, so the wrapper names it after the row instead.
          role={htmlFor ? undefined : "group"}
          aria-labelledby={htmlFor ? undefined : labelId}
          aria-describedby={description ? descriptionId : undefined}
          className={cn(
            "flex shrink-0 items-center",
            // When stacked, line the control up with the text, not the icon.
            stackOnMobile && icon && s.stackIndent,
            disabled && "pointer-events-none",
            controlClassName,
          )}
        >
          {/* `pointer-events-none` alone leaves the control usable with the keyboard. */}
          <fieldset disabled={disabled} role="none" className="contents">
            {toggle ? cloneElement(toggle, { id: toggleId }) : control}
          </fieldset>
        </div>
      </div>
    );
  },
);
SettingRow.displayName = "SettingRow";
