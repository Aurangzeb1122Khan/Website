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

export async function reorderCvItems(section: string, ids: number[]): Promise<CvItemActionState> {
  await requireAdmin();
  if (!section || !Array.isArray(ids) || ids.length === 0) {
    return { error: "Invalid reorder request.", success: null };
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (let i = 0; i < ids.length; i++) {
      await client.query(`UPDATE cv_items SET position=$1 WHERE id=$2 AND section=$3`, [i, ids[i], section]);
    }
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("[reorderCvItems] failed:", err);
    return { error: SAVE_FAILED, success: null };
  } finally {
    client.release();
  }
  revalidateCvPaths();
  return { error: null, success: "Order saved." };
}
