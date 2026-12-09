"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";

type RotatingTextProps = {
  items: string[];
  interval?: number;
  className?: string;
};

/**
 * Shows one item at a time and fades to the next. The first item is in the server HTML,
 * screen readers get the full list once, and visitors who prefer reduced motion see
 * a static first item.
 */
export default function RotatingText({ items, interval = 2600, className = "" }: RotatingTextProps) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduceMotion || items.length < 2) return;
    const timer = setInterval(() => setIndex((current) => (current + 1) % items.length), interval);
    return () => clearInterval(timer);
  }, [reduceMotion, items.length, interval]);

  if (items.length === 0) return null;

  return (
    <>
      <span className="sr-only">{items.join(", ")}</span>
      <span aria-hidden="true" className={`inline-block ${className}`}>
        <AnimatePresence mode="wait" initial={false}>
          <m.span
            key={items[index % items.length]}
            className="inline-block"
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -10, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {items[index % items.length]}
          </m.span>
        </AnimatePresence>
      </span>
    </>
  );
}