"use client";

import { useEffect, useRef } from "react";

const DENSITY = 0.00016; // stars per square pixel
const ANGLE = Math.PI / 5;

/**
 * Aceternity Stars Background and Shooting Stars on one canvas, drawn outside React, behind its
 * parent (which needs `relative isolate`). Stars twinkle and drift a little with the pointer, and
 * a click sends a shooting star from that spot. For dark screens. `disabled` draws a still sky.
 */
export function Starfield({ disabled = false }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const parent = canvas.parentElement;
    const ctx = canvas.getContext("2d");
    const { color } = getComputedStyle(canvas); // the theme's primary colour, for the shooting stars
    let width = 0, height = 0, stars = [], streaks = [], frame = 0, last = 0, next = 1200;
    const lean = { x: 0, y: 0, toX: 0, toY: 0 };

    const draw = (now) => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#ffffff";
      for (const star of stars) {
        ctx.globalAlpha = disabled ? star.light : star.light * (0.6 + 0.4 * Math.sin(now * star.pace + star.phase));
        ctx.fillRect(star.x + lean.x * star.size, star.y + lean.y * star.size, star.size, star.size);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      for (const { x, y, age } of streaks) {
        // Head and tail run at different speeds, so the line stretches, then fades.
        const head = age * 0.75, tail = Math.max(0, head - Math.min(140, age * 0.35));
        ctx.globalAlpha = Math.max(0, 1 - age / 1100);
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(ANGLE) * tail, y + Math.sin(ANGLE) * tail);
        ctx.lineTo(x + Math.cos(ANGLE) * head, y + Math.sin(ANGLE) * head);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };
    const loop = (now) => {
      const step = Math.min(50, now - (last || now));
      last = now;
      next -= step;
      if (next <= 0) {
        streaks.push({ x: Math.random() * width * 0.8, y: Math.random() * height * 0.4, age: 0 });
        next = 2200 + Math.random() * 2600;
      }
      streaks = streaks.filter((streak) => (streak.age += step) < 1100);
      lean.x += (lean.toX - lean.x) * 0.05;
      lean.y += (lean.toY - lean.y) * 0.05;
      draw(now);
      frame = requestAnimationFrame(loop);
    };
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(2, window.devicePixelRatio);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.scale(ratio, ratio);
      stars = Array.from({ length: Math.round(width * height * DENSITY) }, () => ({
        x: Math.random() * width, y: Math.random() * height, size: Math.random() < 0.15 ? 2 : 1,
        light: 0.25 + Math.random() * 0.6, pace: 0.0008 + Math.random() * 0.0018, phase: Math.random() * 6.28,
      }));
      draw(0);
    });
    resize.observe(canvas);
    if (disabled) return () => resize.disconnect();

    const move = (event) => {
      lean.toX = (event.clientX / window.innerWidth - 0.5) * -14;
      lean.toY = (event.clientY / window.innerHeight - 0.5) * -14;
    };
    const down = (event) => {
      const box = canvas.getBoundingClientRect();
      streaks.push({ x: event.clientX - box.left, y: event.clientY - box.top, age: 0 });
    };
    parent.addEventListener("pointermove", move, { passive: true });
    parent.addEventListener("pointerdown", down, { passive: true });
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      parent.removeEventListener("pointermove", move);
      parent.removeEventListener("pointerdown", down);
    };
  }, [disabled]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full text-primary" />;
}
