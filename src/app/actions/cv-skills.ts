"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";

export type CvSkillActionState = { error: string | null; success: string | null };
const SAVE_FAILED = "The change could not be saved. Please try again.";

function revalidate() {
  revalidatePath("/admin/skills");
}

export async function createSkillCategory(
  _prevState: CvSkillActionState,
  formData: FormData
): Promise<CvSkillActionState> {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const position = Number(formData.get("position") ?? 0);
  if (!name) return { error: "Name required.", success: null };
  try {
    const { rowCount } = await pool.query(
      `INSERT INTO cv_skill_categories (name, position) VALUES ($1, $2)`,
      [name, position]
    );
    if (rowCount !== 1) return { error: SAVE_FAILED, success: null };
  } catch (err) {
    console.error("[createSkillCategory] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }
  revalidate();
  return { error: null, success: "Category added." };
}

export async function createSkill(
  _prevState: CvSkillActionState,
  formData: FormData
): Promise<CvSkillActionState> {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const level = String(formData.get("level") ?? "").trim() || null;
  const position = Number(formData.get("position") ?? 0);
  const rawCat = formData.get("category_id");
  const categoryId = rawCat ? Number(rawCat) : null;
  if (!name) return { error: "Name required.", success: null };
  try {
    const { rowCount } = await pool.query(
      `INSERT INTO cv_skills (category_id, name, level, position) VALUES ($1, $2, $3, $4)`,
      [categoryId, name, level, position]
    );
    if (rowCount !== 1) return { error: SAVE_FAILED, success: null };
  } catch (err) {
    console.error("[createSkill] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }
  revalidate();
  return { error: null, success: "Skill added." };
}
