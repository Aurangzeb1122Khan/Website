"use client";

import { useEffect } from "react";

/**
 * Mount ONCE (in the layout). Any element with the class "nx-spotlight" then gets a soft
 * glow that follows the mouse. Cards only need the class; no wrapper component.
 */
export default function SpotlightEffect() {
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const card = target.closest<HTMLElement>(".nx-spotlight");
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - box.left}px`);
      card.style.setProperty("--my", `${event.clientY - box.top}px`);
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    return () => document.removeEventListener("pointermove", onMove);
  }, []);

  return null;
}