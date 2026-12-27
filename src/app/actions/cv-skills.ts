"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";

export type CvSkillActionState = { error: string | null; success: string | null };
const SAVE_FAILED = "The change could not be saved. Please try again.";

function revalidate() {
  revalidatePath("/admin/skills");
  revalidatePath("/");
  revalidatePath("/cv");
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

export async function deleteSkill(skillId: string | number): Promise<CvSkillActionState> {
  await requireAdmin();
  const id = Number(skillId);
  if (!Number.isSafeInteger(id) || id <= 0) return { error: "Invalid skill ID.", success: null };
  try {
    const { rowCount } = await pool.query(`DELETE FROM cv_skills WHERE id=$1`, [id]);
    if (rowCount !== 1) return { error: SAVE_FAILED, success: null };
  } catch (err) {
    console.error("[deleteSkill] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }
  revalidate();
  return { error: null, success: "Skill deleted." };
}

export async function deleteSkillCategory(categoryId: string | number): Promise<CvSkillActionState> {
  await requireAdmin();
  const id = Number(categoryId);
  if (!Number.isSafeInteger(id) || id <= 0) return { error: "Invalid category ID.", success: null };
  try {
    await pool.query(`UPDATE cv_skills SET category_id=NULL WHERE category_id=$1`, [id]);
    const { rowCount } = await pool.query(`DELETE FROM cv_skill_categories WHERE id=$1`, [id]);
    if (rowCount !== 1) return { error: SAVE_FAILED, success: null };
  } catch (err) {
    console.error("[deleteSkillCategory] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }
  revalidate();
  return { error: null, success: "Category deleted." };
}
