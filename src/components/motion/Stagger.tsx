"use client";

import { createContext, useContext, type ReactNode } from "react";
import { m } from "motion/react";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

// Fade + slide (for sections lower on the page)
const fadeItem = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" as const } },
};

// Slide only: the text stays visible even before JavaScript loads (use for the Hero)
const slideItem = {
  hidden: { y: 16 },
  show: { y: 0, transition: { duration: 0.45, ease: "easeOut" as const } },
};

const FadeContext = createContext(true);

type StaggerProps = {
  children: ReactNode;
  className?: string;
  /** false = position-only motion, never hides content (use in the Hero). */
  fade?: boolean;
};

/** Wrap a group; each <StaggerItem> inside appears one after another. */
export function Stagger({ children, className, fade = true }: StaggerProps) {
  return (
    <FadeContext.Provider value={fade}>
      <m.div
        className={className}
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-60px" }}
      >
        {children}
      </m.div>
    </FadeContext.Provider>
  );
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  const fade = useContext(FadeContext);
  return (
    <m.div className={className} variants={fade ? fadeItem : slideItem}>
      {children}
    </m.div>
  );
}