"use client";

import React, {
  forwardRef,
  useEffect,
  useRef,
  useState,
} from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { cn } from "../../lib/cn";

export interface CarouselProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Each child renders as one slide. */
  children: React.ReactNode;
  /** Initial slide index, clamped to the available slides. */
  defaultIndex?: number;
  /** Fired whenever the active slide changes (arrows, dots, swipe, keys or autoplay). */
  onIndexChange?: (index: number) => void;
  /** Auto-advance interval in ms; 0 disables. Pauses on hover/focus and adds a pause button; starts paused under `prefers-reduced-motion`. */
  autoPlay?: number;
  /** Wrap from the last slide back to the first. */
  loop?: boolean;
  /** Renders the previous/next arrow buttons. */
  showArrows?: boolean;
  /** Renders the dot indicators below the track. */
  showDots?: boolean;
  /** Accessible name for the carousel region. */
  label?: string;

  // 🔥 Full Customization
  /** Styles the overflow-hidden track wrapper. */
  trackClassName?: string;
  /** Styles the sliding flex container that holds all slides. */
  slidesClassName?: string;
  /** Styles each individual slide wrapper. */
  slideClassName?: string;
  /** Styles the previous and next arrow buttons. */
  arrowClassName?: string;
  /** Styles the previous arrow button. */
  prevArrowClassName?: string;
  /** Styles the next arrow button. */
  nextArrowClassName?: string;
  /** Styles the chevron icons inside the arrow buttons. */
  arrowIconClassName?: string;
  /** Styles the dots container. */
  dotsClassName?: string;
  /** Styles each individual dot button. */
  dotClassName?: string;
}

export const Carousel = forwardRef<HTMLDivElement, CarouselProps>(
  function Carousel(
    {
      children,
      defaultIndex = 0,
      onIndexChange,
      autoPlay = 0,
      loop = true,
      showArrows = true,
      showDots = true,
      label = "Carousel",
      className,
      trackClassName,
      slidesClassName,
      slideClassName,
      arrowClassName,
      prevArrowClassName,
      nextArrowClassName,
      arrowIconClassName,
      dotsClassName,
      dotClassName,
      onMouseEnter,
      onMouseLeave,
      onFocus,
      onBlur,
      onKeyDown,
      ...rest
    },
    ref,
  ) {
    const slides = React.Children.toArray(children);
    const count = slides.length;

    const [rawIndex, setIndex] = useState(() => Math.max(defaultIndex, 0));
    // Clamped here, so removing slides never leaves the track past the last one.
    const index = Math.min(rawIndex, Math.max(count - 1, 0));
    const [hovered, setHovered] = useState(false);
    const [focusWithin, setFocusWithin] = useState(false);
    const [stopped, setStopped] = useState(false);
    const paused = hovered || focusWithin || stopped;
    const touchStartX = useRef<number | null>(null);

    const goTo = (next: number) => {
      let target = next;
      if (loop) {
        target = (next + count) % count;
      } else {
        target = Math.min(Math.max(next, 0), count - 1);
      }
      if (target === index) return;
      setIndex(target);
      onIndexChange?.(target);
    };
    const goToRef = useRef(goTo);
    goToRef.current = goTo;

    useEffect(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setStopped(true);
    }, []);

    // Auto-play with cleanup; paused on hover/focus for readability and a11y.
    useEffect(() => {
      if (!autoPlay || paused || count <= 1) return;
      if (!loop && index === count - 1) return;
      const handle = setTimeout(() => goToRef.current(index + 1), autoPlay);
      return () => clearTimeout(handle);
    }, [autoPlay, paused, count, loop, index]);

    if (count === 0) return null;

    const arrowClasses = cn(
      "absolute top-1/2 z-10 -translate-y-1/2 rounded-full border border-border bg-background/80 p-2",
      "text-foreground backdrop-blur transition-colors hover:bg-accent",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      "disabled:pointer-events-none disabled:opacity-40",
      arrowClassName,
    );

    const pauseButton = autoPlay > 0 && count > 1 && (
      <button
        type="button"
        aria-label={stopped ? "Start automatic slides" : "Stop automatic slides"}
        onClick={() => setStopped(!stopped)}
        className={cn(
          "inline-flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          // The icon is swapped under the pointer; Safari would miss it leaving the old one.
          "[&_svg]:pointer-events-none",
          !showDots && "absolute right-3 top-3 z-10 border border-border bg-background",
        )}
      >
        {stopped ? (
          <Play aria-hidden="true" className="h-3.5 w-3.5" />
        ) : (
          <Pause aria-hidden="true" className="h-3.5 w-3.5" />
        )}
      </button>
    );

    return (
      <div
        ref={ref}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        tabIndex={-1}
        onMouseEnter={(e) => {
          onMouseEnter?.(e);
          setHovered(true);
        }}
        onMouseLeave={(e) => {
          onMouseLeave?.(e);
          setHovered(false);
        }}
        onFocus={(e) => {
          onFocus?.(e);
          // A click on slide text focuses the carousel itself; no control is lost then.
          setFocusWithin(e.target !== e.currentTarget);
        }}
        onBlur={(e) => {
          onBlur?.(e);
          if (!e.currentTarget.contains(e.relatedTarget)) setFocusWithin(false);
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          // Fields and players use the arrows themselves.
          const target = e.target as HTMLElement;
          if (target.isContentEditable || target.closest("input,textarea,select,audio,video")) return;
          e.preventDefault();
          // The slide being left turns inert, which would drop the focus inside it.
          if (target.closest('[aria-roledescription="slide"]')) e.currentTarget.focus();
          goTo(index + (e.key === "ArrowLeft" ? -1 : 1));
        }}
        className={cn("relative w-full outline-none", className)}
        {...rest}
      >
        {/* Track */}
        <div
          className={cn("overflow-hidden rounded-xl", trackClassName)}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const delta = e.changedTouches[0].clientX - touchStartX.current;
            touchStartX.current = null;
            if (Math.abs(delta) > 40) goTo(delta < 0 ? index + 1 : index - 1);
          }}
        >
          <div
            className={cn(
              "flex transition-transform duration-300 ease-out motion-reduce:transition-none",
              slidesClassName,
            )}
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {slides.map((slide, i) => (
              <div
                key={i}
                role="group"
                aria-roledescription="slide"
                aria-label={`Slide ${i + 1} of ${count}`}
                aria-hidden={i !== index}
                // Hidden slides shouldn't be tabbable.
                inert={i !== index ? true : undefined}
                className={cn("w-full shrink-0", slideClassName)}
              >
                {slide}
              </div>
            ))}
          </div>
        </div>

        {/* Arrows */}
        {showArrows && count > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous slide"
              disabled={!loop && index === 0}
              onClick={() => goTo(index - 1)}
              className={cn(arrowClasses, "left-3", prevArrowClassName)}
            >
              <ChevronLeft
                aria-hidden="true"
                className={cn("h-4 w-4", arrowIconClassName)}
              />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              disabled={!loop && index === count - 1}
              onClick={() => goTo(index + 1)}
              className={cn(arrowClasses, "right-3", nextArrowClassName)}
            >
              <ChevronRight
                aria-hidden="true"
                className={cn("h-4 w-4", arrowIconClassName)}
              />
            </button>
          </>
        )}

        {/* Dots */}
        {showDots && count > 1 && (
          <div className={cn("mt-3 flex flex-wrap items-center justify-center gap-4", dotsClassName)}>
            {pauseButton}
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => goTo(i)}
                className={cn(
                  // The pseudo-element makes the target 24px without a bigger dot.
                  "relative h-2 rounded-full transition-all before:absolute before:-inset-2",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  i === index
                    ? "w-5 bg-primary"
                    : "w-2 bg-muted-foreground/80 hover:bg-muted-foreground",
                  dotClassName,
                )}
              />
            ))}
          </div>
        )}
        {!showDots && pauseButton}
      </div>
    );
  },
);

Carousel.displayName = "Carousel";
