"use client";

import { useTransition } from "react";
import { deleteMedia } from "@/app/actions/cv-media";

export function DeleteMediaButton({ mediaId }: { mediaId: number }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (!confirm("Delete this media record? This cannot be undone.")) return;
        startTransition(async () => {
          await deleteMedia(mediaId);
        });
      }}
      className="rounded bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
    >
      {pending ? "Deleting…" : "Delete"}
    </button>
  );
}