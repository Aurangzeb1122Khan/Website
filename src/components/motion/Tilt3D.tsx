"use client";

import type { ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { m } from "motion/react";

/** Small 3D tilt on mouse move, keyboard focus only. No new packages. */
export default function Tilt3D({ children, className }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();

  // Tilt values: reduce sensitivity when reduced motion is on
  const tiltDeg = reduced ? 2 : 6;

  return (
    <m.div
      whileHover={{ rotateY: tiltDeg, rotateX: -tiltDeg, transition: { duration: 0.2 } }}
      whileFocus={{ rotateY: 0, rotateX: 0, transition: { duration: 0.15 } }}
      className={className}
    >
      {children}
    </m.div>
  );
}