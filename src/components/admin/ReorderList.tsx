"use client";

import { useTransition } from "react";
import { reorderCvItems } from "@/app/actions/cv-items";

export type ReorderItem = { id: number; title: string };

export function ReorderList({ section, items }: { section: string; items: ReorderItem[] }) {
  const [pending, startTransition] = useTransition();

  function move(index: number, delta: -1 | 1) {
    const next = [...items];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    const ids = next.map((i) => i.id);
    startTransition(async () => {
      await reorderCvItems(section, ids);
    });
  }

  return (
    <ul className="space-y-2">
      {items.map((item, i) => (
        <li key={item.id} className="flex items-center gap-2 rounded border border-white/10 px-3 py-2">
          <span className="flex-1 text-sm text-neutral-100">{item.title}</span>
          <button
            type="button"
            disabled={pending || i === 0}
            onClick={() => move(i, -1)}
            className="rounded px-2 py-1 text-xs disabled:opacity-40"
            aria-label="Move up"
          >
            ↑
          </button>
          <button
            type="button"
            disabled={pending || i === items.length - 1}
            onClick={() => move(i, 1)}
            className="rounded px-2 py-1 text-xs disabled:opacity-40"
            aria-label="Move down"
          >
            ↓
          </button>
        </li>
      ))}
    </ul>
  );
}