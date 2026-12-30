"use client";

import React, { useEffect, useRef, useState, CSSProperties } from "react";
import { User } from "lucide-react";
import { cn } from "../../lib/cn";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "responsive";
type AvatarVariant = "circular" | "rounded" | "square";
type StatusPosition = "top-left" | "top-right" | "bottom-left" | "bottom-right";

export interface AvatarProps {
  /** Image source URL. When missing, or when it fails to load, the fallback initials (or icon) render instead. */
  src?: string;
  /** Accessibility label for the image (default "User avatar"; the online/offline status is added to it), and the source used to derive initials when fallback isn't provided. */
  alt?: string;
  /** Avatar dimensions. "responsive" currently resolves to the same fixed size as "md" internally. */
  size?: AvatarSize;
  /** Shape of the avatar: full circle, rounded corners, or square. */
  variant?: AvatarVariant;
  /** Shows a status dot using the success color to indicate the user is online. */
  isOnline?: boolean;
  /** Shows a status dot using the muted color to indicate the user is offline. */
  isOffline?: boolean;
  /** Adds a ring outline around the avatar. */
  ring?: boolean;
  /** Explicit fallback text (e.g. initials) shown instead of the image; not auto-truncated, unlike the initials derived from alt. */
  fallback?: string;
  /** Click handler; when provided, the avatar becomes a focusable, keyboard-activatable button. */
  onClick?: () => void;
  /** Corner where the online/offline status dot is placed. */
  statusPosition?: StatusPosition;
  /** Additional classes for the avatar's root element. */
  className?: string;
  /** Additional classes for the status dot. */
  statusClassName?: string;
  /** Inline styles for the avatar's root element. */
  style?: CSSProperties;
  /** Inline styles for the status dot. */
  statusStyle?: CSSProperties;

  // Full customization hooks below — style the image, fallback, and default icon independently.
  /** Additional classes for the rendered <img> element. */
  imageClassName?: string;
  /** Additional classes for the fallback wrapper shown when there is no image. */
  fallbackClassName?: string;
  /** Additional classes for the default user icon shown when there is no image and no initials. */
  iconClassName?: string;
}

// Size maps with proper pixel values for status dots
const sizeMap: Record<Exclude<AvatarSize, "responsive">, number> = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 48,
  xl: 56,
  "2xl": 64,
};

const fontSizeMap: Record<Exclude<AvatarSize, "responsive">, string> = {
  xs: "text-xs",
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
  xl: "text-xl",
  "2xl": "text-2xl",
};

const dimensionMap: Record<Exclude<AvatarSize, "responsive">, string> = {
  xs: "w-6 h-6",
  sm: "w-8 h-8",
  md: "w-10 h-10",
  lg: "w-12 h-12",
  xl: "w-14 h-14",
  "2xl": "w-16 h-16",
};

const variantMap: Record<AvatarVariant, string> = {
  circular: "rounded-full",
  rounded: "rounded-lg",
  square: "rounded-none",
};

const statusPositionMap: Record<StatusPosition, string> = {
  "top-left": "-top-0.5 -left-0.5",
  "top-right": "-top-0.5 -right-0.5",
  "bottom-left": "-bottom-0.5 -left-0.5",
  "bottom-right": "-bottom-0.5 -right-0.5",
};

// Get status dot size based on avatar size
const getStatusDotSize = (size: Exclude<AvatarSize, "responsive">): string => {
  const sizes: Record<Exclude<AvatarSize, "responsive">, string> = {
    xs: "w-2 h-2",
    sm: "w-2.5 h-2.5",
    md: "w-3 h-3",
    lg: "w-3.5 h-3.5",
    xl: "w-4 h-4",
    "2xl": "w-4.5 h-4.5",
  };
  return sizes[size];
};

// Get status border width based on avatar size
const getStatusBorderWidth = (
  size: Exclude<AvatarSize, "responsive">,
): string => {
  const borders: Record<Exclude<AvatarSize, "responsive">, string> = {
    xs: "border",
    sm: "border",
    md: "border-2",
    lg: "border-2",
    xl: "border-[3px]",
    "2xl": "border-[3px]",
  };
  return borders[size];
};

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt,
  size = "md",
  variant = "circular",
  isOnline = false,
  isOffline = false,
  fallback,
  ring = false,
  onClick,
  statusPosition = "bottom-right",
  className = "",
  statusClassName = "",
  style,
  statusStyle,
  imageClassName = "",
  fallbackClassName = "",
  iconClassName = "",
}) => {
  // The src that failed, so a new src gets its own try.
  const [failedSrc, setFailedSrc] = useState<string>();
  const imgRef = useRef<HTMLImageElement>(null);
  // A server-rendered image can fail before React listens: load it again so onError runs.
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth === 0) img.src = img.src;
  }, []);
  const clickable = !!onClick;
  const resolvedSize = size === "responsive" ? "md" : size;

  const initials =
    fallback ||
    (alt ?? "")
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  const status = isOnline ? "online" : isOffline ? "offline" : "";
  const name = alt ?? "User avatar";

  // Presence uses the status palette: success = online, muted = offline —
  // not the brand primary, which may be any hue the theme defines. Border
  // width/color are applied once by the dot itself.
  const statusColor = isOnline
    ? "bg-success"
    : isOffline
      ? "bg-muted-foreground"
      : "";

  const statusDotSize = getStatusDotSize(resolvedSize);
  const statusBorderWidth = getStatusBorderWidth(resolvedSize);

  return (
    <div
      role={clickable ? "button" : "img"}
      tabIndex={clickable ? 0 : -1}
      aria-label={[name, status].filter(Boolean).join(", ")}
      onClick={onClick}
      className={cn(
        "relative inline-flex items-center justify-center",
        dimensionMap[resolvedSize],
        variantMap[variant],
        "bg-background text-foreground transition-all duration-200",
        clickable && "cursor-pointer hover:scale-105 active:scale-95",
        ring && "ring-2 ring-border ring-offset-2",
        className,
      )}
      style={{
        ...style,
        ...(ring ? { ringColor: "var(--border)" } : {}),
      }}
      onKeyDown={(e) => {
        if (clickable && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      {src && src !== failedSrc ? (
        <img
          ref={imgRef}
          src={src}
          alt={name}
          onError={() => setFailedSrc(src)}
          className={cn(
            "w-full h-full object-cover",
            variantMap[variant],
            imageClassName,
          )}
        />
      ) : (
        <div
          className={cn(
            "w-full h-full flex items-center justify-center bg-muted text-foreground font-semibold",
            fontSizeMap[resolvedSize],
            variantMap[variant],
            fallbackClassName,
          )}
        >
          {initials || (
            <User
              className={cn("w-1/2 h-1/2 text-muted-foreground", iconClassName)}
            />
          )}
        </div>
      )}

      {/* Status Dot - Now properly visible */}
      {(isOnline || isOffline) && (
        <span
          title={isOnline ? "Online" : "Offline"}
          className={cn(
            "absolute z-10 rounded-full border-background shadow-md",
            statusPositionMap[statusPosition],
            statusColor,
            statusDotSize,
            statusBorderWidth,
            statusClassName,
          )}
          style={{
            ...statusStyle,
          }}
        />
      )}
    </div>
  );
};

// Export additional helper for responsive sizing
export const getAvatarSize = (size: AvatarSize): number => {
  if (size === "responsive") return 40;
  return sizeMap[size];
};
