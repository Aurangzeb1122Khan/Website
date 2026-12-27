"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";

export type LinkActionState = { error: string | null; success: string | null };

export async function linkSkillToItem(itemId: number, skillId: number): Promise<LinkActionState> {
  await requireAdmin();
  const i = Number(itemId);
  const s = Number(skillId);
  if (!Number.isSafeInteger(i) || i <= 0 || !Number.isSafeInteger(s) || s <= 0) {
    return { error: "Invalid IDs.", success: null };
  }
  try {
    await pool.query(
      `INSERT INTO cv_item_skills (item_id, skill_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [i, s]
    );
  } catch (err) {
    console.error("[linkSkillToItem] failed:", err);
    return { error: "Could not link skill.", success: null };
  }
  revalidatePath("/admin/links");
  return { error: null, success: "Skill linked." };
}

export async function unlinkSkillFromItem(itemId: number, skillId: number): Promise<LinkActionState> {
  await requireAdmin();
  const i = Number(itemId);
  const s = Number(skillId);
  if (!Number.isSafeInteger(i) || i <= 0 || !Number.isSafeInteger(s) || s <= 0) {
    return { error: "Invalid IDs.", success: null };
  }
  try {
    await pool.query(`DELETE FROM cv_item_skills WHERE item_id=$1 AND skill_id=$2`, [i, s]);
  } catch (err) {
    console.error("[unlinkSkillFromItem] failed:", err);
    return { error: "Could not unlink skill.", success: null };
  }
  revalidatePath("/admin/links");
  return { error: null, success: "Skill unlinked." };
}
