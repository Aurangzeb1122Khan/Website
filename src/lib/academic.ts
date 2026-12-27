import { cacheLife, cacheTag } from "next/cache";
import { pool } from "./postgres";
import { semesters as fallbackSemesters } from "@/data/academic";
import type { Semester, Course } from "@/data/academic";

export async function getAcademic(): Promise<{ semesters: Semester[]; coursework: Course[] }> {
  "use cache";
  cacheLife("hours");
  cacheTag("public-cv");
  try {
    const { rows: semRows } = await pool.query<{
      id: number; name: string; gpa: string | null; status: string; sort_order: number;
    }>(
      `SELECT id, name, gpa, status, sort_order FROM semesters WHERE is_public=true ORDER BY (regexp_match(name, '\\d{4}'))[1]::int ASC, CASE WHEN name ILIKE '%spring%' THEN 0 WHEN name ILIKE '%summer%' THEN 1 WHEN name ILIKE '%fall%' THEN 2 ELSE 3 END ASC, id ASC`
    );
    if (semRows.length === 0) {
      return { semesters: fallbackSemesters, coursework: fallbackSemesters.flatMap((s) => s.courses).filter((c) => c.showInCoursework !== false) };
    }
    const { rows: courseRows } = await pool.query<{
      semester_id: number; code: string | null; name: string; credits: number | null; grade: string | null; status: string; sort_order: number; is_public: boolean;
    }>(
      `SELECT semester_id, code, name, credits, grade, status, sort_order, is_public FROM courses WHERE is_public=true ORDER BY sort_order ASC, id ASC`
    );
    const coursesBySem = new Map<number, Course[]>();
    for (const c of courseRows) {
      const course: Course = {
        name: c.name,
        grade: c.grade ?? "",
        category: "Other",
        showInCoursework: c.is_public,
      };
      const arr = coursesBySem.get(c.semester_id) ?? [];
      arr.push(course);
      coursesBySem.set(c.semester_id, arr);
    }
    const sems: Semester[] = semRows.map((s) => ({
      name: s.name,
      gpa: s.gpa != null ? Number(s.gpa) : null,
      cumulativeGpa: null,
      status: s.status === "in_progress" ? "in-progress" : "completed",
      courses: coursesBySem.get(s.id) ?? [],
    }));
    // compute cumulative gpa sequentially for completed semesters
    let cum = 0; let count = 0;
    for (const s of sems) {
      if (s.status === "completed" && s.gpa != null) {
        cum = (cum * count + s.gpa) / (count + 1);
        count++;
        s.cumulativeGpa = Number(cum.toFixed(2));
      }
    }
    const cw = sems.flatMap((s) => s.courses).filter((c) => c.showInCoursework !== false);
    return { semesters: sems, coursework: cw.length > 0 ? cw : fallbackSemesters.flatMap((s) => s.courses).filter((c) => c.showInCoursework !== false) };
  } catch {
    return { semesters: fallbackSemesters, coursework: fallbackSemesters.flatMap((s) => s.courses).filter((c) => c.showInCoursework !== false) };
  }
}