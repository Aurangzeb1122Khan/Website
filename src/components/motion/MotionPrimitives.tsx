"use client";

import type { ReactNode } from "react";
import { m, useScroll, useSpring } from "motion/react";

// Motion tokens — single source of truth for physics
export const editorialSilkCurve = [0.22, 1, 0.36, 1] as const;
export const precisionSpring = { stiffness: 420, damping: 34, mass: 0.7 } as const;
export const cardLiftSpring = { stiffness: 300, damping: 26 } as const;

// Scroll hairline — 2px progress track at viewport top
export function ScrollHairline({ className }: { className?: string }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <m.div
      className={className}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: "2px",
        background: "currentColor",
        opacity: 0.3,
        zIndex: 1000,
        scaleX,
        transformOrigin: "0%",
      }}
    />
  );
}

// RevealSection — scroll-reveal with glide, opacity, and blur settle
export function RevealSection({
  children,
  className,
  delay = 0,
}: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <m.div
      className={className}
      initial={{ y: 16, opacity: 0, filter: "blur(4px)" }}
      whileInView={{ y: 0, opacity: 1, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.6,
        delay,
        ease: editorialSilkCurve,
      }}
    >
      {children}
    </m.div>
  );
}

// StaggerContainer — wraps a group with staggered entrance
export function StaggerContainer({
  children,
  className,
  delay = 0,
}: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <m.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.7,
        delay,
        staggerChildren: 0.05,
        ease: editorialSilkCurve,
      }}
    >
      {children}
    </m.div>
  );
}

// StaggerItem — individual item within a StaggerContainer
export function StaggerItem({
  children,
  className,
}: { children: ReactNode; className?: string }) {
  return (
    <m.div
      className={className}
      initial={{ y: 16, opacity: 0 }}
      transition={{
        type: "spring",
        stiffness: 340,
        damping: 30,
        mass: 0.7,
        delay: 0.05,
      }}
    >
      {children}
    </m.div>
  );
}