"use client";

import { ArrowLeft, Check, Lock } from "lucide-react";

const STEPS = ["Bag", "Address", "Delivery", "Payment"];

/**
 * No menu to wander off into: where you are, what is left, and the way back.
 * at: the open step, from 0. onStep(index): a finished step was pressed.
 */
export default function CheckoutHeader({ at = 1, onStep }) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background text-foreground">
      <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center gap-x-6 px-4 py-4 sm:px-6 lg:grid-cols-[1fr_minmax(0,38rem)_1fr]">
        <a href="#shop" className="flex h-11 items-center gap-2 justify-self-start font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"><ArrowLeft size={18} aria-hidden="true" />Back to the shop</a>
        <p className="flex items-center gap-2 justify-self-end font-medium lg:order-last"><Lock size={16} aria-hidden="true" /><span className="max-sm:sr-only">Secure checkout</span></p>
        <nav aria-label="Checkout steps" className="max-lg:col-span-2 max-lg:mt-3">
          <ol className="relative grid grid-cols-4">
            {/* The line runs from the middle of the first step to the middle of the last. */}
            <li aria-hidden="true" className="absolute inset-x-[12.5%] top-[1.1rem] h-1 bg-border"><span style={{ transform: `scaleX(${at / (STEPS.length - 1)})` }} className="block h-full origin-left bg-primary transition-transform duration-700 ease-[cubic-bezier(.7,0,.15,1)] motion-reduce:transition-none" /></li>
            {STEPS.map((label, index) => {
              const done = index < at;
              return (
                <li key={label} className="relative">
                  <button type="button" disabled={index > at} aria-current={index === at ? "step" : undefined} onClick={() => onStep?.(index)} className="group flex w-full cursor-pointer flex-col items-center gap-1.5 rounded-lg focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-default">
                    <span className={`grid size-10 place-items-center rounded-full border-4 border-background font-semibold transition-colors duration-500 ${index <= at ? "bg-primary text-primary-foreground" : "bg-border"}`}>{done ? <Check size={18} strokeWidth={3} aria-hidden="true" /> : index + 1}</span>
                    <span className={`text-sm sm:text-base ${index === at ? "font-semibold" : "group-enabled:underline group-enabled:underline-offset-4"}`}>{label}{done && <span className="sr-only">, done</span>}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    </header>
  );
}
