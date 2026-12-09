"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { Sun, Moon } from "lucide-react";
import { m } from "motion/react";

const emptySubscribe = () => () => {};

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!mounted) {
    return (
      <button
        type="button"
        className="theme-button"
        aria-label="Loading theme"
      >
        Theme
      </button>
    );
  }

  const isDark = theme === "dark";

  return (
    <m.button
      whileTap={{ scale: 0.9 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="theme-button"
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
    >
      {isDark ? (
        <Sun
          className="h-5 w-5"
          aria-hidden="true"
        />
      ) : (
        <Moon
          className="h-5 w-5"
          aria-hidden="true"
        />
      )}
    </m.button>
  );
}