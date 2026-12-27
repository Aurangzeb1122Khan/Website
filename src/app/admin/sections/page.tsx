import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";
import { createCvItem, deleteCvItem, reorderCvItems } from "@/app/actions/cv-items";


export const metadata: Metadata = {
  title: "CV Sections | NEXUS Admin",
  robots: { index: false, follow: false },
};

interface Row {
  id: number;
  section: string;
  status: string;
  position: number;
  title: string;
}

interface PageProps {
  searchParams?: Promise<{ status?: string }>;
}

async function SectionsContent({ statusFilter }: { statusFilter: string | undefined }) {
  await requireAdmin();
  const params: unknown[] = [];
  let where = "";
  if (statusFilter && ["draft", "published", "hidden"].includes(statusFilter)) {
    params.push(statusFilter);
    where = "WHERE status = $1";
  }
  const { rows } = await pool.query<Row>(
    `SELECT id, section, status, position, title FROM cv_items ${where} ORDER BY section ASC, position ASC, id ASC`,
    params
  );

  const statuses = ["all", "draft", "published", "hidden"];

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="text-2xl font-semibold text-neutral-100">CV Sections</h1>

      <nav className="mt-4 flex gap-2">
        {statuses.map((s) => {
          const href = s === "all" ? "/admin/sections" : `/admin/sections?status=${s}`;
          const active = (statusFilter ?? "all") === s;
          return (
            <a
              key={s}
              href={href}
              className={`rounded px-3 py-1 text-xs font-medium ${
                active
                  ? "bg-blue-600 text-white"
                  : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
              }`}
            >
              {s}
            </a>
          );
        })}
      </nav>

      <form action={async (fd: FormData) => { "use server"; await createCvItem({ error: null, success: null }, fd); }} className="mt-6 space-y-3 rounded-xl border border-neutral-800 bg-neutral-900/60 p-5">
        <h2 className="text-base font-semibold text-neutral-100">Add item</h2>
        <div className="grid gap-3 sm:grid-cols-4">
          <input name="section" placeholder="section (e.g. projects)" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" required />
          <input name="title" placeholder="title" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" required />
          <select name="status" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" defaultValue="draft">
            <option value="draft">draft</option>
            <option value="published">published</option>
            <option value="hidden">hidden</option>
          </select>
          <input name="position" type="number" defaultValue="0" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" />
        </div>
        <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
          Add
        </button>
      </form>

      <form action={async (fd: FormData) => { "use server"; await reorderCvItems(fd.get("section") as string, String(fd.get("ids") ?? "").split(",").map((v) => Number(v.trim())).filter((n) => Number.isSafeInteger(n) && n > 0)); }} className="mt-6 space-y-3 rounded-xl border border-neutral-800 bg-neutral-900/60 p-5">
        <h2 className="text-base font-semibold text-neutral-100">Reorder items</h2>
        <p className="text-xs text-neutral-400">Enter section name and comma-separated item IDs in desired order.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <input name="section" placeholder="section" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" required />
          <input name="ids" placeholder="ids (e.g. 3,1,2)" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" required />
        </div>
        <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
          Save order
        </button>
      </form>

      <section className="mt-8 space-y-2">
        <h2 className="text-base font-semibold text-neutral-100">Items ({rows.length})</h2>
        {rows.length === 0 ? (
          <p className="text-sm text-neutral-400">No items yet.</p>
        ) : (
          <ul className="space-y-2">
            {rows.map((r) => (
              <li key={r.id} className="flex items-center justify-between rounded border border-neutral-800 bg-neutral-900/60 px-4 py-2 text-sm">
                <span>
                  <span className="font-medium text-neutral-100">{r.title}</span>
                  <span className="ml-2 text-neutral-400">[{r.section}] #{r.position} · {r.status}</span>
                </span>
                <form action={async () => { "use server"; await deleteCvItem(r.id); }}>
                  <button type="submit" className="text-xs text-red-400 hover:text-red-300">Delete</button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

export default async function AdminSectionsPage({ searchParams }: PageProps) {
  const sp = (await searchParams) ?? {};
  return (
    <Suspense fallback={<p className="p-6 text-sm text-neutral-400">Loading…</p>}>
      <SectionsContent statusFilter={sp.status} />
    </Suspense>
  );
}
