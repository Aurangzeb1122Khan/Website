import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";
import {
  createSemester,
  updateSemester,
  deleteSemester,
  createCourse,
  updateCourse,
  deleteCourse,
  toggleCourseVisibility,
  seedAcademicData,
} from "@/app/actions/academics";

export const metadata: Metadata = {
  title: "CV Sections | NEXUS Admin",
  robots: { index: false, follow: false },
};

async function SectionsContent() {
  await requireAdmin();
  const { rows: semesters } = await pool.query<{ id: number; name: string; gpa: string | null; status: string }>(
    `SELECT id, name, gpa, status FROM semesters ORDER BY (regexp_match(name, '\\d{4}'))[1]::int ASC, CASE WHEN name ILIKE '%spring%' THEN 0 WHEN name ILIKE '%summer%' THEN 1 WHEN name ILIKE '%fall%' THEN 2 ELSE 3 END ASC, id ASC`
  );
  const { rows: courses } = await pool.query<{ id: number; semester_id: number; code: string | null; name: string; credits: number | null; grade: string | null; status: string; is_public: boolean }>(
    `SELECT id, semester_id, code, name, credits, grade, status, is_public FROM courses ORDER BY sort_order ASC, id ASC`
  );

  return (
    <main className="mx-auto max-w-5xl px-6 py-12 space-y-8">
      <h1 className="text-2xl font-semibold text-neutral-100">CV Sections</h1>
      <form action={async () => { "use server"; await seedAcademicData(); }}>
        <button type="submit" className="rounded bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
          Seed academic data
        </button>
      </form>

      {/* Add Semester */}
      <form action={async (fd: FormData) => { "use server"; await createSemester(fd); }} className="rounded-xl border border-white/10 bg-zinc-900/50 p-5 space-y-3">
        <h2 className="text-base font-semibold text-neutral-100">Add Semester</h2>
        <div className="grid gap-3 sm:grid-cols-4">
          <input name="name" placeholder="Semester (e.g. Fall 2024)" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" required />
          <input name="gpa" placeholder="GPA (optional)" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" />
          <select name="status" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" defaultValue="completed">
            <option value="completed">completed</option>
            <option value="in_progress">in_progress</option>
          </select>
          <button type="submit" className="rounded bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Add Semester</button>
        </div>
      </form>

      {/* Add Course */}
      <form action={async (fd: FormData) => { "use server"; await createCourse(fd); }} className="rounded-xl border border-white/10 bg-zinc-900/50 p-5 space-y-3">
        <h2 className="text-base font-semibold text-neutral-100">Add Course</h2>
        <div className="grid gap-3 sm:grid-cols-7">
          <select name="semesterId" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" required>
            {semesters.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <input name="code" placeholder="Code" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" />
          <input name="name" placeholder="Course name" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" required />
          <input name="credits" placeholder="Credits" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" />
          <input name="grade" placeholder="Grade" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" />
          <select name="status" className="rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" defaultValue="completed">
            <option value="completed">completed</option>
            <option value="in_progress">in_progress</option>
          </select>
          <button type="submit" className="rounded bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Add Course</button>
        </div>
      </form>

      <section className="space-y-6">
        <h2 className="text-base font-semibold text-neutral-100">Courses by Semester</h2>
        {semesters.length === 0 ? (
          <p className="text-sm text-neutral-400">No semesters yet. Add one above.</p>
        ) : (
          semesters.map((sem) => {
            const semCourses = courses.filter((c) => c.semester_id === sem.id);
            return (
              <div key={sem.id} className="rounded-xl border border-white/10 bg-zinc-900/60 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-zinc-950/40">
                  <div>
                    <span className="font-semibold text-neutral-100">{sem.name}</span>
                    {sem.gpa ? <span className="ml-3 text-xs text-neutral-400">GPA {sem.gpa}</span> : null}
                    <span className="ml-3 text-xs text-neutral-500">{semCourses.length} courses</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <details className="inline-block">
                      <summary className="cursor-pointer text-xs text-blue-400 hover:text-blue-300">Edit</summary>
                      <form action={async (fd: FormData) => { "use server"; await updateSemester(fd); }} className="mt-2 space-y-2">
                        <input type="hidden" name="id" value={sem.id} />
                        <input name="name" defaultValue={sem.name} className="rounded border border-neutral-700 bg-neutral-950 px-2 py-1 text-xs" required />
                        <input name="gpa" defaultValue={sem.gpa ?? ""} placeholder="GPA" className="rounded border border-neutral-700 bg-neutral-950 px-2 py-1 text-xs" />
                        <select name="status" defaultValue={sem.status} className="rounded border border-neutral-700 bg-neutral-950 px-2 py-1 text-xs">
                          <option value="completed">completed</option>
                          <option value="in_progress">in_progress</option>
                        </select>
                        <button type="submit" className="rounded bg-emerald-600 px-2 py-1 text-xs text-white">Save</button>
                      </form>
                    </details>
                    <form action={async () => { "use server"; await deleteSemester(sem.id); }}>
                      <button type="submit" className="text-xs text-red-400 hover:text-red-300">Delete semester</button>
                    </form>
                  </div>
                </div>
                {semCourses.length === 0 ? (
                  <p className="px-4 py-3 text-sm text-neutral-500">No courses yet.</p>
                ) : (
                  <table className="w-full text-sm">
                    <thead className="text-xs uppercase tracking-wider text-neutral-500">
                      <tr>
                        <th className="text-left px-4 py-2">Code</th>
                        <th className="text-left px-4 py-2">Name</th>
                        <th className="text-left px-4 py-2">Credits</th>
                        <th className="text-left px-4 py-2">Grade</th>
                        <th className="text-left px-4 py-2">Status</th>
                        <th className="text-left px-4 py-2">Public</th>
                        <th className="text-right px-4 py-2">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {semCourses.map((c) => (
                        <tr key={c.id} className="border-t border-white/5">
                          <td className="px-4 py-2 text-neutral-200">{c.code ?? "—"}</td>
                          <td className="px-4 py-2 text-neutral-100">{c.name}</td>
                          <td className="px-4 py-2 text-neutral-400">{c.credits ?? "—"}</td>
                          <td className="px-4 py-2 text-neutral-400">{c.grade ?? "—"}</td>
                          <td className="px-4 py-2 text-neutral-400">{c.status}</td>
                          <td className="px-4 py-2">
                            <form action={async () => { "use server"; await toggleCourseVisibility(c.id); }}>
                              <button type="submit" className={`text-xs ${c.is_public ? "text-emerald-400" : "text-amber-400"}`}>
                                {c.is_public ? "Public" : "Hidden"}
                              </button>
                            </form>
                          </td>
                          <td className="px-4 py-2 text-right space-x-2">
                            <details className="inline-block">
                              <summary className="cursor-pointer text-xs text-blue-400 hover:text-blue-300">Edit</summary>
                              <form action={async (fd: FormData) => { "use server"; await updateCourse(fd); }} className="mt-2 space-y-1 text-left">
                                <input type="hidden" name="id" value={c.id} />
                                <input name="code" defaultValue={c.code ?? ""} placeholder="Code" className="rounded border border-neutral-700 bg-neutral-950 px-2 py-1 text-xs" />
                                <input name="name" defaultValue={c.name} placeholder="Name" className="rounded border border-neutral-700 bg-neutral-950 px-2 py-1 text-xs" required />
                                <input name="credits" defaultValue={c.credits ?? ""} placeholder="Credits" className="rounded border border-neutral-700 bg-neutral-950 px-2 py-1 text-xs" />
                                <input name="grade" defaultValue={c.grade ?? ""} placeholder="Grade" className="rounded border border-neutral-700 bg-neutral-950 px-2 py-1 text-xs" />
                                <select name="status" defaultValue={c.status} className="rounded border border-neutral-700 bg-neutral-950 px-2 py-1 text-xs">
                                  <option value="completed">completed</option>
                                  <option value="in_progress">in_progress</option>
                                </select>
                                <button type="submit" className="rounded bg-emerald-600 px-2 py-1 text-xs text-white">Save</button>
                              </form>
                            </details>
                            <form action={async () => { "use server"; await deleteCourse(c.id); }} className="inline">
                              <button type="submit" className="text-xs text-red-400 hover:text-red-300">Delete</button>
                            </form>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            );
          })
        )}
      </section>
    </main>
  );
}

export default function AdminSectionsPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-neutral-400">Loading…</p>}>
      <SectionsContent />
    </Suspense>
  );
}