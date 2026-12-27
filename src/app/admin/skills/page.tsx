import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";
import { createSkillCategory, createSkill, deleteSkill, deleteSkillCategory } from "@/app/actions/cv-skills";

export const metadata: Metadata = {
  title: "Skills | NEXUS Admin",
  robots: { index: false, follow: false },
};

interface CategoryRow {
  id: number;
  name: string;
  position: number;
}

interface SkillRow {
  id: number;
  category_id: number | null;
  name: string;
  level: string | null;
  position: number;
  evidence_count: number;
}

async function SkillsContent() {
  await requireAdmin();
  const { rows: categories } = await pool.query<CategoryRow>(
    `SELECT id, name, position FROM cv_skill_categories ORDER BY position ASC, id ASC`
  );
  const { rows: skills } = await pool.query<SkillRow>(
    `SELECT s.id, s.category_id, s.name, s.level, s.position,
            COUNT(cis.item_id)::int AS evidence_count
     FROM cv_skills s
     LEFT JOIN cv_item_skills cis ON cis.skill_id = s.id
     GROUP BY s.id
     ORDER BY s.position ASC, s.id ASC`
  );

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="text-2xl font-semibold text-neutral-100">Skills</h1>

      <form action={async (fd: FormData) => { "use server"; await createSkillCategory({ error: null, success: null }, fd); }} className="mt-6 space-y-3 rounded-xl border border-neutral-800 bg-neutral-900/60 p-5">
        <h2 className="text-base font-semibold text-neutral-100">Add category</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input name="name" placeholder="category name" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" required />
          <input name="position" type="number" defaultValue="0" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" />
        </div>
        <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Add category</button>
      </form>

      <form action={async (fd: FormData) => { "use server"; await createSkill({ error: null, success: null }, fd); }} className="mt-6 space-y-3 rounded-xl border border-neutral-800 bg-neutral-900/60 p-5">
        <h2 className="text-base font-semibold text-neutral-100">Add skill</h2>
        <div className="grid gap-3 sm:grid-cols-4">
          <select name="category_id" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm">
            <option value="">Uncategorized</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <input name="name" placeholder="skill name" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" required />
          <input name="level" placeholder="level (optional)" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" />
          <input name="position" type="number" defaultValue="0" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" />
        </div>
        <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Add skill</button>
      </form>

      <section className="mt-8 space-y-4">
        <h2 className="text-base font-semibold text-neutral-100">Categories &amp; skills ({categories.length} / {skills.length})</h2>
        {categories.map((cat) => (
          <div key={cat.id} className="rounded border border-neutral-800 bg-neutral-900/60 p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-neutral-100">{cat.name}</h3>
              <form action={async () => { "use server"; await deleteSkillCategory(cat.id); }}>
                <button type="submit" className="text-xs text-red-400 hover:text-red-300">Delete category</button>
              </form>
            </div>
            <ul className="mt-2 space-y-1 text-sm text-neutral-300">
              {skills.filter((s) => s.category_id === cat.id).map((s) => (
                <li key={s.id} className="flex items-center justify-between">
                  <span>{s.name}{s.level ? ` — ${s.level}` : ""}{s.evidence_count === 0 ? " ⚠ no evidence" : ""}</span>
                  <form action={async () => { "use server"; await deleteSkill(s.id); }}>
                    <button type="submit" className="text-xs text-red-400 hover:text-red-300">Delete</button>
                  </form>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {skills.filter((s) => s.category_id === null).length > 0 && (
          <div className="rounded border border-neutral-800 bg-neutral-900/60 p-4">
            <h3 className="font-medium text-neutral-100">Uncategorized</h3>
            <ul className="mt-2 space-y-1 text-sm text-neutral-300">
              {skills.filter((s) => s.category_id === null).map((s) => (
                <li key={s.id} className="flex items-center justify-between">
                  <span>{s.name}{s.level ? ` — ${s.level}` : ""}{s.evidence_count === 0 ? " ⚠ no evidence" : ""}</span>
                  <form action={async () => { "use server"; await deleteSkill(s.id); }}>
                    <button type="submit" className="text-xs text-red-400 hover:text-red-300">Delete</button>
                  </form>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </main>
  );
}

export default function AdminSkillsPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-neutral-400">Loading…</p>}>
      <SkillsContent />
    </Suspense>
  );
}
