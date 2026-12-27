"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";

export type AcademicActionState = { error: string | null; success: string | null };

const SAVE_FAILED = "The change could not be saved. Please try again.";

function revalidate() {
  revalidatePath("/admin/sections");
  revalidatePath("/");
  revalidatePath("/cv");
}

function parseId(v: unknown): number | null {
  const n = Number(String(v ?? "").trim());
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

export async function createSemester(formData: FormData): Promise<AcademicActionState> {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const gpaRaw = String(formData.get("gpa") ?? "").trim();
  const status = String(formData.get("status") ?? "completed").trim();
  if (!name) return { error: "Semester name is required.", success: null };
  try {
    await pool.query(
      `INSERT INTO semesters (name, gpa, status, sort_order, is_public)
       VALUES ($1, $2, $3, 0, true)`,
      [name, gpaRaw ? Number(gpaRaw) : null, status]
    );
  } catch (err) {
    console.error("[createSemester] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }
  revalidate();
  return { error: null, success: "Semester added." };
}

export async function updateSemester(formData: FormData): Promise<AcademicActionState> {
  await requireAdmin();
  const id = parseId(formData.get("id"));
  const name = String(formData.get("name") ?? "").trim();
  const gpaRaw = String(formData.get("gpa") ?? "").trim();
  const status = String(formData.get("status") ?? "completed").trim();
  if (!id || !name) return { error: "Missing fields.", success: null };
  try {
    await pool.query(
      `UPDATE semesters SET name=$1, gpa=$2, status=$3, updated_at=now() WHERE id=$4`,
      [name, gpaRaw ? Number(gpaRaw) : null, status, id]
    );
  } catch (err) {
    console.error("[updateSemester] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }
  revalidate();
  return { error: null, success: "Semester updated." };
}

export async function deleteSemester(idRaw: string | number): Promise<AcademicActionState> {
  await requireAdmin();
  const id = parseId(idRaw);
  if (!id) return { error: "Invalid id.", success: null };
  try {
    await pool.query("DELETE FROM semesters WHERE id=$1", [id]);
  } catch (err) {
    console.error("[deleteSemester] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }
  revalidate();
  return { error: null, success: "Semester deleted." };
}

export async function createCourse(formData: FormData): Promise<AcademicActionState> {
  await requireAdmin();
  const semesterId = parseId(formData.get("semesterId"));
  const code = String(formData.get("code") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const creditsRaw = String(formData.get("credits") ?? "").trim();
  const grade = String(formData.get("grade") ?? "").trim();
  const status = String(formData.get("status") ?? "completed").trim();
  if (!semesterId || !name) return { error: "Semester and name required.", success: null };
  try {
    await pool.query(
      `INSERT INTO courses (semester_id, code, name, credits, grade, status, sort_order, is_public)
       VALUES ($1,$2,$3,$4,$5,$6,0,true)`,
      [semesterId, code || null, name, creditsRaw ? Number(creditsRaw) : null, grade || null, status]
    );
  } catch (err) {
    console.error("[createCourse] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }
  revalidate();
  return { error: null, success: "Course added." };
}

export async function updateCourse(formData: FormData): Promise<AcademicActionState> {
  await requireAdmin();
  const id = parseId(formData.get("id"));
  const code = String(formData.get("code") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const creditsRaw = String(formData.get("credits") ?? "").trim();
  const grade = String(formData.get("grade") ?? "").trim();
  const status = String(formData.get("status") ?? "completed").trim();
  if (!id || !name) return { error: "Missing fields.", success: null };
  try {
    await pool.query(
      `UPDATE courses SET code=$1, name=$2, credits=$3, grade=$4, status=$5, updated_at=now() WHERE id=$6`,
      [code || null, name, creditsRaw ? Number(creditsRaw) : null, grade || null, status, id]
    );
  } catch (err) {
    console.error("[updateCourse] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }
  revalidate();
  return { error: null, success: "Course updated." };
}

export async function deleteCourse(idRaw: string | number): Promise<AcademicActionState> {
  await requireAdmin();
  const id = parseId(idRaw);
  if (!id) return { error: "Invalid id.", success: null };
  try {
    await pool.query("DELETE FROM courses WHERE id=$1", [id]);
  } catch (err) {
    console.error("[deleteCourse] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }
  revalidate();
  return { error: null, success: "Course deleted." };
}

export async function toggleCourseVisibility(idRaw: string | number): Promise<AcademicActionState> {
  await requireAdmin();
  const id = parseId(idRaw);
  if (!id) return { error: "Invalid id.", success: null };
  try {
    await pool.query("UPDATE courses SET is_public = NOT is_public, updated_at=now() WHERE id=$1", [id]);
  } catch (err) {
    console.error("[toggleCourseVisibility] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }
  revalidate();
  return { error: null, success: "Visibility updated." };
}

export async function seedAcademicData(): Promise<AcademicActionState> {
  await requireAdmin();
  const { semesters } = await import("@/data/academic");
  try {
    for (let i = 0; i < semesters.length; i++) {
      const s = semesters[i];
      const res = await pool.query<{ id: number }>(
        `INSERT INTO semesters (name, gpa, status, sort_order, is_public)
         VALUES ($1,$2,$3,$4,true)
         ON CONFLICT (name) DO UPDATE SET gpa=EXCLUDED.gpa, status=EXCLUDED.status, sort_order=EXCLUDED.sort_order
         RETURNING id`,
        [s.name, s.gpa, s.status === "in-progress" ? "in_progress" : "completed", i]
      );
      const semId = res.rows[0]?.id;
      if (!semId) continue;
      for (let j = 0; j < s.courses.length; j++) {
        const c = s.courses[j];
        await pool.query(
          `INSERT INTO courses (semester_id, code, name, credits, grade, status, sort_order, is_public)
           VALUES ($1,$2,$3,$4,$5,$6,$7,true)
           ON CONFLICT (semester_id, lower(name)) DO NOTHING`,
          [semId, null, c.name, null, c.grade, c.grade === "In progress" ? "in_progress" : "completed", j]
        );
      }
    }
  } catch (err) {
    console.error("[seedAcademicData] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }
  revalidate();
  return { error: null, success: "Seeded." };
}