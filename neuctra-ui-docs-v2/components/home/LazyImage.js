"use client";

import { useState } from "react";

// Serves the original file untouched. A themed pulse holds the space until it
// loads; lazy unless `priority`. Plain <img> so it works outside Next.js too.
export default function LazyImage({
  src,
  alt,
  width,
  height,
  priority = false,
  className = "",
  imgClassName = "",
  ...rest
}) {
  const [state, setState] = useState("loading"); // loading | loaded | error

  // A cached image can finish before React attaches onLoad.
  const checkCached = (img) => {
    if (img?.complete) setState(img.naturalWidth ? "loaded" : "error");
  };

  return (
    <span
      data-lazy-img
      className={`relative block ${className}`}
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      {state !== "loaded" && (
        <span
          aria-hidden="true"
          className={`absolute inset-0 grid place-items-center rounded-xl bg-muted ${
            state === "loading" ? "motion-safe:animate-pulse" : ""
          }`}
        >
          {state === "error" && <span className="text-xs text-muted-foreground">Image unavailable</span>}
        </span>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element -- original file on purpose, works outside Next.js */}
      <img
        ref={checkCached}
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        draggable={false}
        onLoad={() => setState("loaded")}
        onError={() => setState("error")}
        className={`relative h-full w-full select-none transition-opacity duration-500 motion-reduce:transition-none ${
          state === "loaded" ? "opacity-100" : "opacity-0"
        } ${imgClassName}`}
        {...rest}
      />
    </span>
  );
}
