import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";
import { createMedia } from "@/app/actions/cv-media";
import { DeleteMediaButton } from "@/components/admin/DeleteMediaButton";

export const metadata: Metadata = {
  title: "Media | NEXUS Admin",
  robots: { index: false, follow: false },
};

interface MediaRow {
  id: number;
  storage_key: string;
  original_name: string;
  content_type: string;
  size_bytes: number;
  is_ready: boolean;
}

async function MediaContent() {
  await requireAdmin();
  const { rows } = await pool.query<MediaRow>(
    `SELECT id, storage_key, original_name, content_type, size_bytes, is_ready
     FROM cv_media ORDER BY id DESC`
  );

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="text-2xl font-semibold text-neutral-100">Media</h1>
      <p className="mt-2 text-sm text-neutral-400">
        Register metadata for files uploaded to object storage. Files must be uploaded out-of-band; this records the reference.
      </p>

      <form action={async (fd: FormData) => { "use server"; await createMedia({ error: null, success: null }, fd); }} className="mt-6 space-y-3 rounded-xl border border-neutral-800 bg-neutral-900/60 p-5">
        <h2 className="text-base font-semibold text-neutral-100">Add media record</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input name="storage_key" placeholder="storage key (e.g. cv/photo.jpg)" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" required />
          <input name="original_name" placeholder="original file name" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" required />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <select name="content_type" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" required>
            <option value="image/jpeg">image/jpeg</option>
            <option value="image/png">image/png</option>
            <option value="image/webp">image/webp</option>
            <option value="application/pdf">application/pdf</option>
          </select>
          <input name="size_bytes" type="number" placeholder="size in bytes" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" required />
        </div>
        <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
          Add
        </button>
      </form>

      <section className="mt-8 space-y-2">
        <h2 className="text-base font-semibold text-neutral-100">Records ({rows.length})</h2>
        {rows.length === 0 ? (
          <p className="text-sm text-neutral-400">No media records yet.</p>
        ) : (
          <ul className="space-y-2">
            {rows.map((r) => (
              <li key={r.id} className="rounded border border-neutral-800 bg-neutral-900/60 px-4 py-2 text-sm">
                <span className="font-medium text-neutral-100">{r.original_name}</span>
                <span className="ml-2 text-neutral-400">
                  {r.content_type} · {r.size_bytes} bytes · {r.is_ready ? "ready" : "pending"}
                </span>
                <div className="mt-1 text-xs text-neutral-500">{r.storage_key}</div>
                <div className="mt-2">
                  <DeleteMediaButton mediaId={r.id} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

export default function AdminMediaPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-neutral-400">Loading…</p>}>
      <MediaContent />
    </Suspense>
  );
}
