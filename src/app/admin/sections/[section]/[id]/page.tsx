import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";
import {
  readCvItemFields,
  validateCvItem,
} from "@/lib/cv-validation";
import { updateCvItem } from "@/app/actions/cv-items";
import { DeleteItemButton } from "@/components/admin/DeleteItemButton";

export const metadata: Metadata = {
  title: "Edit CV Item | NEXUS Admin",
  robots: { index: false, follow: false },
};

async function EditorContent({ section, id }: { section: string; id: string }) {
  await requireAdmin();
  const numericId = Number(id);
  if (!Number.isSafeInteger(numericId) || numericId <= 0) notFound();

  const { rows } = await pool.query<{
    id: number;
    section: string;
    status: string;
    position: number;
    title: string;
    body: unknown;
  }>(
    `SELECT id, section, status, position, title, body FROM cv_items WHERE id = $1 AND section = $2`,
    [numericId, section]
  );
  const item = rows[0];
  if (!item) notFound();

  async function save(formData: FormData) {
    "use server";
    const values = readCvItemFields(formData);
    const errors = validateCvItem(values);
    if (Object.keys(errors).length > 0) return;
    await updateCvItem({ error: null, success: null }, formData);
  }


  return (
    <main className="mx-auto max-w-2xl px-6 py-12 space-y-6">
      <h1 className="text-2xl font-semibold text-neutral-100">Edit item</h1>
      <p className="text-sm text-neutral-400">
        Section: <span className="text-neutral-200">{item.section}</span> · ID {item.id}
      </p>

      <form action={save} className="space-y-4 rounded-xl border border-white/10 bg-zinc-900/50 p-5">
        <input type="hidden" name="id" value={item.id} />
        <input type="hidden" name="section" value={item.section} />

        <label className="block space-y-1">
          <span className="text-sm text-neutral-300">Title</span>
          <input
            name="title"
            defaultValue={item.title}
            required
            maxLength={255}
            className="w-full rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm text-neutral-300">Status</span>
          <select
            name="status"
            defaultValue={item.status}
            className="w-full rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm"
          >
            <option value="draft">draft</option>
            <option value="published">published</option>
            <option value="hidden">hidden</option>
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-sm text-neutral-300">Position</span>
          <input
            name="position"
            type="number"
            min={0}
            max={9999}
            defaultValue={item.position}
            className="w-full rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm"
          />
        </label>

        <button
          type="submit"
          className="rounded bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Save changes
        </button>
      </form>

      <div className="pt-2">
        <DeleteItemButton itemId={numericId} />
      </div>
    </main>
  );
}

export default function AdminSectionItemPage({
  params,
}: {
  params: Promise<{ section: string; id: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-neutral-400">Loading…</p>}>
      <ParamsBridge params={params} />
    </Suspense>
  );
}

async function ParamsBridge({ params }: { params: Promise<{ section: string; id: string }> }) {
  const { section, id } = await params;
  return <EditorContent section={section} id={id} />;
}
