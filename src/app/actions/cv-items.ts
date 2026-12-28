"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";
import {
  readCvItemFields,
  validateCvItem,
  type CvItemFields,
} from "@/lib/cv-validation";

export type CvItemActionState = {
  error: string | null;
  success: string | null;
};

const SAVE_FAILED = "The change could not be saved. Please try again.";

function revalidateCvPaths() {
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/cv");
}

function parseId(value: unknown): number | null {
  const id = Number(String(value ?? "").trim());
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export async function createCvItem(
  _prevState: CvItemActionState,
  formData: FormData
): Promise<CvItemActionState> {
  await requireAdmin();

  const values: CvItemFields = readCvItemFields(formData);
  const errors = validateCvItem(values);
  if (Object.keys(errors).length > 0) {
    return { error: "Please fix the highlighted fields.", success: null };
  }

  const status = values.status.trim();
  const position = Number(values.position.trim());

  try {
    const { rows } = await pool.query<{ id: number }>(
      `INSERT INTO cv_items (section, status, position, title, body)
       VALUES ($1, $2, $3, $4, '{}'::jsonb) RETURNING id`,
      [values.section.trim(), status, position, values.title.trim()]
    );
    if (rows.length !== 1) {
      return { error: SAVE_FAILED, success: null };
    }
  } catch (err) {
    console.error("[createCvItem] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }

  revalidateCvPaths();
  return { error: null, success: "Item added." };
}

export async function updateCvItem(
  _prevState: CvItemActionState,
  formData: FormData
): Promise<CvItemActionState> {
  await requireAdmin();

  const id = parseId(formData.get("id"));
  const values: CvItemFields = readCvItemFields(formData);
  const errors = validateCvItem(values);
  if (!id) return { error: "Missing item ID.", success: null };
  if (Object.keys(errors).length > 0) {
    return { error: "Please fix the highlighted fields.", success: null };
  }

  const status = values.status.trim();
  const position = Number(values.position.trim());

  try {
    const { rowCount } = await pool.query(
      `UPDATE cv_items SET section=$1, status=$2, position=$3, title=$4, version=version+1, updated_at=NOW()
       WHERE id=$5`,
      [values.section.trim(), status, position, values.title.trim(), id]
    );
    if (rowCount !== 1) {
      return { error: SAVE_FAILED, success: null };
    }
  } catch (err) {
    console.error("[updateCvItem] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }

  revalidateCvPaths();
  return { error: null, success: "Item updated." };
}

export async function deleteCvItem(itemId: string | number): Promise<CvItemActionState> {
  await requireAdmin();
  const id = parseId(itemId);
  if (!id) return { error: "Invalid item ID.", success: null };

  try {
    const { rowCount } = await pool.query(`DELETE FROM cv_items WHERE id=$1`, [id]);
    if (rowCount !== 1) {
      return { error: SAVE_FAILED, success: null };
    }
  } catch (err) {
    console.error("[deleteCvItem] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }

  revalidateCvPaths();
  return { error: null, success: "Item deleted." };
}

export async function createSemester(formData: FormData): Promise<CvItemActionState> {
  await requireAdmin();
  const semester = String(formData.get("semester") ?? "").trim();
  const gpa = String(formData.get("gpa") ?? "").trim();
  if (!semester) return { error: "Semester name is required.", success: null };
  try {
    await pool.query(
      `INSERT INTO cv_items (section, status, position, title, body)
       VALUES ('semesters', 'published', 0, $1, $2::jsonb)`,
      [semester, JSON.stringify({ gpa: gpa || null })]
    );
  } catch (err) {
    console.error("[createSemester] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }
  revalidateCvPaths();
  return { error: null, success: "Semester added." };
}

export async function deleteSemester(semester: string): Promise<CvItemActionState> {
  await requireAdmin();
  const name = semester.trim();
  if (!name) return { error: "Missing semester.", success: null };
  try {
    await pool.query(
      `DELETE FROM cv_items WHERE section='courses' AND body->>'semester' = $1`,
      [name]
    );
    await pool.query(
      `DELETE FROM cv_items WHERE section='semesters' AND title = $1`,
      [name]
    );
  } catch (err) {
    console.error("[deleteSemester] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }
  revalidateCvPaths();
  return { error: null, success: "Semester deleted." };
}

export async function createCourse(formData: FormData): Promise<CvItemActionState> {
  await requireAdmin();
  const semester = String(formData.get("semester") ?? "").trim();
  const code = String(formData.get("code") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const credits = String(formData.get("credits") ?? "").trim();
  const grade = String(formData.get("grade") ?? "").trim();
  const courseStatus = String(formData.get("courseStatus") ?? "Completed").trim();
  const visible = String(formData.get("visible") ?? "published").trim();
  if (!semester || !code || !name) {
    return { error: "Semester, code, and name are required.", success: null };
  }
  const status = visible === "hidden" ? "hidden" : "published";
  try {
    await pool.query(
      `INSERT INTO cv_items (section, status, position, title, body)
       VALUES ('courses', $1, 0, $2, $3::jsonb)`,
      [
        status,
        name,
        JSON.stringify({ semester, code, name, credits: credits || null, grade: grade || null, courseStatus }),
      ]
    );
  } catch (err) {
    console.error("[createCourse] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }
  revalidateCvPaths();
  return { error: null, success: "Course added." };
}

export async function deleteCourse(itemId: string | number): Promise<CvItemActionState> {
  return deleteCvItem(itemId);
}

export async function toggleCourseVisibility(itemId: string | number): Promise<CvItemActionState> {
  await requireAdmin();
  const id = parseId(itemId);
  if (!id) return { error: "Invalid item ID.", success: null };
  try {
    await pool.query(
      `UPDATE cv_items
       SET status = CASE WHEN status = 'published' THEN 'hidden' ELSE 'published' END,
           version = version + 1, updated_at = NOW()
       WHERE id = $1 AND section = 'courses'`,
      [id]
    );
  } catch (err) {
    console.error("[toggleCourseVisibility] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }
  revalidateCvPaths();
  return { error: null, success: "Visibility updated." };
}
export async function updateSemester(
  formData: FormData
): Promise<CvItemActionState> {
  await requireAdmin();
  const id = parseId(formData.get("id"));
  const name = String(formData.get("name") ?? "").trim();
  const gpa = String(formData.get("gpa") ?? "").trim();
  const status = String(formData.get("status") ?? "completed").trim();
  if (!id || !name) return { error: "Missing fields.", success: null };
  try {
    const existing = await pool.query<{ body: Record<string, unknown> | null }>(
      "SELECT body FROM cv_items WHERE id=$1 AND section='semesters'",
      [id]
    );
    const prev = (existing.rows[0]?.body ?? {}) as Record<string, unknown>;
    await pool.query(
      `UPDATE cv_items SET title=$1, body=$2::jsonb, version=version+1, updated_at=NOW()
       WHERE id=$3 AND section='semesters'`,
      [name, JSON.stringify({ gpa: gpa ? Number(gpa) : null, status, cumulativeGpa: prev.cumulativeGpa ?? null }), id]
    );
  } catch (err) {
    console.error("[updateSemester] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }
  revalidateCvPaths();
  return { error: null, success: "Semester updated." };
}

export async function updateCourse(formData: FormData): Promise<CvItemActionState> {
  await requireAdmin();
  const id = parseId(formData.get("id"));
  const code = String(formData.get("code") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const credits = String(formData.get("credits") ?? "").trim();
  const grade = String(formData.get("grade") ?? "").trim();
  const courseStatus = String(formData.get("courseStatus") ?? "Completed").trim();
  const visible = String(formData.get("visible") ?? "published").trim();
  if (!id || !code || !name) return { error: "Missing fields.", success: null };
  const status = visible === "hidden" ? "hidden" : "published";
  try {
    const existing = await pool.query<{ body: Record<string, unknown> | null }>(
      "SELECT body FROM cv_items WHERE id=$1 AND section='courses'",
      [id]
    );
    const prev = (existing.rows[0]?.body ?? {}) as Record<string, unknown>;
    await pool.query(
      `UPDATE cv_items SET title=$1, status=$2, body=$3::jsonb, version=version+1, updated_at=NOW()
       WHERE id=$4 AND section='courses'`,
      [
        name,
        status,
        JSON.stringify({
          semester: prev.semester,
          code,
          name,
          credits: credits || null,
          grade: grade || null,
          courseStatus,
          category: prev.category,
          showInCoursework: prev.showInCoursework,
        }),
        id,
      ]
    );
  } catch (err) {
    console.error("[updateCourse] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }
  revalidateCvPaths();
  return { error: null, success: "Course updated." };
}

export async function seedAcademicData(): Promise<CvItemActionState> {
  await requireAdmin();
  const { semesters } = await import("@/data/academic");
  try {
    for (const s of semesters) {
      const exists = await pool.query(
        "SELECT 1 FROM cv_items WHERE section='semesters' AND title=$1",
        [s.name]
      );
      if (exists.rowCount === 0) {
        await pool.query(
          "INSERT INTO cv_items (section, status, position, title, body) VALUES ('semesters','published',0,$1,$2::jsonb)",
          [s.name, JSON.stringify({ gpa: s.gpa, status: s.status })]
        );
      }
      for (const c of s.courses) {
        const cexists = await pool.query(
          "SELECT 1 FROM cv_items WHERE section='courses' AND title=$1 AND body->>'semester'=$2",
          [c.name, s.name]
        );
        if (cexists.rowCount === 0) {
          await pool.query(
            "INSERT INTO cv_items (section, status, position, title, body) VALUES ('courses','published',0,$1,$2::jsonb)",
            [
              c.name,
              JSON.stringify({
                semester: s.name,
                code: "",
                name: c.name,
                credits: null,
                grade: c.grade,
                courseStatus: c.grade === "In progress" ? "In Progress" : "Completed",
                category: c.category,
                showInCoursework: c.showInCoursework !== false,
              }),
            ]
          );
        }
      }
    }
  } catch (err) {
    console.error("[seedAcademicData] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }
  revalidateCvPaths();
  return { error: null, success: "Seeded." };
}

export async function reorderCvItems(section: string, ids: number[]): Promise<CvItemActionState> {
  await requireAdmin();
  const trimmedSection = typeof section === "string" ? section.trim() : "";
  if (!trimmedSection || !Array.isArray(ids) || ids.length === 0) {
    return { error: "Invalid reorder request.", success: null };
  }
  // Validate ids: positive safe integers, no duplicates.
  const parsed: number[] = [];
  const seen = new Set<number>();
  for (const raw of ids) {
    const id = Number(String(raw ?? "").trim());
    if (!Number.isSafeInteger(id) || id <= 0) {
      return { error: "Invalid reorder request.", success: null };
    }
    if (seen.has(id)) {
      return { error: "Invalid reorder request.", success: null };
    }
    seen.add(id);
    parsed.push(id);
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // Fetch the exact set of item ids belonging to this section.
    const { rows: existing } = await client.query<{ id: number }>(
      `SELECT id FROM cv_items WHERE section = $1`,
      [trimmedSection]
    );
    const existingIds = new Set(existing.map((r) => Number(r.id)));
    if (existingIds.size !== parsed.length) {
      await client.query("ROLLBACK");
      return { error: "Invalid reorder request.", success: null };
    }
    for (const id of parsed) {
      if (!existingIds.has(id)) {
        await client.query("ROLLBACK");
        return { error: "Invalid reorder request.", success: null };
      }
    }
    for (let i = 0; i < parsed.length; i++) {
      const { rowCount } = await client.query(
        `UPDATE cv_items SET position=$1, version=version+1, updated_at=NOW() WHERE id=$2 AND section=$3`,
        [i, parsed[i], trimmedSection]
      );
      if (rowCount !== 1) {
        throw new Error("update_failed");
      }
    }
    await client.query("COMMIT");
  } catch (err) {
    try { await client.query("ROLLBACK"); } catch {}
    console.error("[reorderCvItems] failed:", err);
    return { error: SAVE_FAILED, success: null };
  } finally {
    client.release();
  }
  revalidateCvPaths();
  return { error: null, success: "Order saved." };
}
