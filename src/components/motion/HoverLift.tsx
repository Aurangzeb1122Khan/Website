"use client";

import type { ReactNode } from "react";
import { m } from "motion/react";

/** Lifts a card slightly on hover and presses it slightly on click. */
export default function HoverLift({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <m.div
      className={className}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
    >
      {children}
    </m.div>
  );
}