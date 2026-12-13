"use client";

import type { ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { m } from "motion/react";

/** Lifts a card slightly on hover and presses it slightly on click. */
export default function HoverLift({ children, className }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();

  // When reduced motion is on, disable lift and tap scale entirely
  const liftY = reduced ? 0 : -4;
  const tapScale = reduced ? 1 : 0.99;

  return (
    <m.div
      className={className}
      whileHover={{ y: liftY }}
      whileTap={{ scale: tapScale }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
    >
      {children}
    </m.div>
  );
}
