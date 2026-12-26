"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export default function RefreshButton() {
  const router = useRouter();
  const [isRefreshing, startRefresh] = useTransition();
  const [isReloading, setIsReloading] = useState(false);

  function handleClick() {
    setIsReloading(true);
    startRefresh(() => {
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isRefreshing || isReloading}
      className="inline-flex items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900/60 px-3 py-1.5 text-xs font-medium text-neutral-300 transition hover:border-emerald-500/40 hover:text-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path
          d="M13.5 8a5.5 5.5 0 1 1-1.61-3.89"
          strokeLinecap="round"
        />
        <path
          d="M13.5 1.5V4.5H10.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {isRefreshing ? "Refreshing..." : "Refresh"}
    </button>
  );
}
