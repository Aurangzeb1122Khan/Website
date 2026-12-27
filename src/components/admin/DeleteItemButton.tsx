"use client";

import { useTransition } from "react";
import { deleteCvItem } from "@/app/actions/cv-items";

export function DeleteItemButton({ itemId }: { itemId: number }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (!confirm("Delete this item? This cannot be undone.")) return;
        startTransition(async () => {
          await deleteCvItem(itemId);
        });
      }}
      className="rounded bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
    >
      {pending ? "Deleting…" : "Delete item"}
    </button>
  );
}