"use client";;
import React, { useState, useEffect, useRef, useCallback } from "react";
import { AnimatePresence, motion, animate, useInView, useMotionValue, useTransform } from "motion/react";
import { cn } from "@/lib/utils";
import { GripVertical } from "lucide-react";

export const Compare = ({
  firstImage = "",
  secondImage = "",
  className,
  firstImageClassName,
  secondImageClassname,
  initialSliderPercentage = 50,
  slideMode = "hover",
  showHandlebar = true,
  autoplay = false,
  autoplayDuration = 5000,
  firstImageAlt = "",
  secondImageAlt = "",
  label = "Compare the two images"
}) => {
  // Slider position lives in a motion value so autoplay and dragging never re-render React.
  const sliderX = useMotionValue(initialSliderPercentage);
  const handleLeft = useTransform(sliderX, (v) => `${v}%`);
  const firstClip = useTransform(sliderX, (v) => `inset(0 ${100 - v}% 0 0)`);
  const [isDragging, setIsDragging] = useState(false);
  const [isMouseOver, setIsMouseOver] = useState(false);

  const sliderRef = useRef(null);
  const inputRef = useRef(null);
  const inView = useInView(sliderRef);

  // Keep the range input's value (read by screen readers) in step without a render.
  useEffect(
    () => sliderX.on("change", (v) => inputRef.current && (inputRef.current.value = String(Math.round(v)))),
    [sliderX]
  );

  // Autoplay only while visible and untouched.
  useEffect(() => {
    if (!autoplay || !inView || isMouseOver) return;
    const controls = animate(sliderX, [0, 100, 0], {
      duration: (autoplayDuration * 2) / 1000,
      ease: "linear",
      repeat: Infinity,
    });
    return () => controls.stop();
  }, [autoplay, autoplayDuration, inView, isMouseOver, sliderX]);

  function mouseEnterHandler() {
    setIsMouseOver(true);
  }

  function mouseLeaveHandler() {
    setIsMouseOver(false);
    if (slideMode === "hover") {
      sliderX.set(initialSliderPercentage);
    }
    if (slideMode === "drag") {
      setIsDragging(false);
    }
  }

  const handleStart = useCallback(
    (clientX) => {
      if (slideMode === "drag") {
        setIsDragging(true);
      }
    },
    [slideMode]
  );

  const handleEnd = useCallback(() => {
    if (slideMode === "drag") {
      setIsDragging(false);
    }
  }, [slideMode]);

  const handleMove = useCallback(
    (clientX) => {
      if (!sliderRef.current) return;
      if (slideMode === "hover" || (slideMode === "drag" && isDragging)) {
        const rect = sliderRef.current.getBoundingClientRect();
        const percent = ((clientX - rect.left) / rect.width) * 100;
        sliderX.set(Math.max(0, Math.min(100, percent)));
      }
    },
    [slideMode, isDragging, sliderX]
  );

  const handleMouseDown = useCallback(
    (e) => handleStart(e.clientX),
    [handleStart]
  );
  const handleMouseUp = useCallback(() => handleEnd(), [handleEnd]);
  const handleMouseMove = useCallback(
    (e) => handleMove(e.clientX),
    [handleMove]
  );

  const handleTouchStart = useCallback(
    (e) => {
      if (!autoplay) {
        handleStart(e.touches[0].clientX);
      }
    },
    [handleStart, autoplay]
  );

  const handleTouchEnd = useCallback(() => {
    if (!autoplay) {
      handleEnd();
    }
  }, [handleEnd, autoplay]);

  const handleTouchMove = useCallback(
    (e) => {
      if (!autoplay) {
        handleMove(e.touches[0].clientX);
      }
    },
    [handleMove, autoplay]
  );

  return (
    <div
      ref={sliderRef}
      className={cn("w-[400px] h-[400px] overflow-hidden has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-4 has-[input:focus-visible]:outline-primary", className)}
      style={{
        position: "relative",
        cursor: slideMode === "drag" ? "grab" : "col-resize",
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={mouseLeaveHandler}
      onMouseEnter={mouseEnterHandler}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchMove={handleTouchMove}
    >
      {/* Keyboard and screen-reader control; the pointer handlers cover mouse and touch. */}
      <input
        type="range"
        min={0}
        max={100}
        ref={inputRef}
        defaultValue={initialSliderPercentage}
        onChange={(e) => {
          setIsMouseOver(true); // stops autoplay until the pointer leaves
          sliderX.set(Number(e.target.value));
        }}
        aria-label={label}
        className="sr-only"
      />
      <AnimatePresence initial={false}>
        <motion.div
          className="h-full w-px absolute top-0 m-auto z-30 bg-gradient-to-b from-transparent from-[5%] to-[95%] via-primary to-transparent"
          style={{
            left: handleLeft,
            top: "0",
            zIndex: 40,
          }}
          transition={{ duration: 0 }}
        >
          <div className="w-36 h-full [mask-image:radial-gradient(100px_at_left,white,transparent)] absolute top-1/2 -translate-y-1/2 left-0 bg-gradient-to-r from-primary/60 via-transparent to-transparent z-20 opacity-50" />
          <div className="w-10 h-1/2 [mask-image:radial-gradient(50px_at_left,white,transparent)] absolute top-1/2 -translate-y-1/2 left-0 bg-gradient-to-r from-primary via-transparent to-transparent z-10 opacity-100" />
          {showHandlebar && (
            <div className="h-5 w-5 rounded-md top-1/2 -translate-y-1/2 bg-foreground z-30 -right-2.5 absolute flex items-center justify-center">
              <GripVertical aria-hidden="true" className="h-4 w-4 text-background" />
            </div>
          )}
        </motion.div>
      </AnimatePresence>
      <div className="overflow-hidden w-full h-full relative z-20 pointer-events-none">
        <AnimatePresence initial={false}>
          {firstImage ? (
            <motion.div
              className={cn(
                "absolute inset-0 z-20 rounded-2xl shrink-0 w-full h-full select-none overflow-hidden",
                firstImageClassName
              )}
              style={{
                clipPath: firstClip,
              }}
              transition={{ duration: 0 }}
            >
              <img
                alt={firstImageAlt}
                src={firstImage}
                loading="lazy"
                decoding="async"
                className={cn(
                  "absolute inset-0  z-20 rounded-2xl shrink-0 w-full h-full select-none",
                  firstImageClassName
                )}
                draggable={false}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <AnimatePresence initial={false}>
        {secondImage ? (
          <motion.img
            className={cn(
              "absolute top-0 left-0 z-[19]  rounded-2xl w-full h-full select-none",
              secondImageClassname
            )}
            alt={secondImageAlt}
            src={secondImage}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
};

