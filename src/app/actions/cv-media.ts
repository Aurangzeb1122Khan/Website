"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";
import { validateMedia, readMediaFields, type MediaFields } from "@/lib/media";
import { generateStorageKey } from "@/lib/storage";

export type CvMediaActionState = { error: string | null; success: string | null };
const SAVE_FAILED = "The change could not be saved. Please try again.";

export async function createMedia(
  _prevState: CvMediaActionState,
  formData: FormData
): Promise<CvMediaActionState> {
  await requireAdmin();
  // Server-generated key: ignore any client-supplied storage_key.
  const fields: MediaFields = readMediaFields(formData);
  const serverKey = generateStorageKey(fields.contentType);
  const errors = validateMedia({ ...fields, storageKey: serverKey });
  if (Object.keys(errors).length > 0) {
    return { error: "Please fix the highlighted fields.", success: null };
  }
  try {
    const { rowCount } = await pool.query(
      `INSERT INTO cv_media (storage_key, original_name, content_type, size_bytes, is_ready)
       VALUES ($1, $2, $3, $4, FALSE)`,
      [serverKey, fields.originalName, fields.contentType, fields.sizeBytes]
    );
    if (rowCount !== 1) return { error: SAVE_FAILED, success: null };
  } catch (err) {
    console.error("[createMedia] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }
  revalidatePath("/admin/media");
  return { error: null, success: "Media record added." };
}

export async function finalizeMedia(id: number): Promise<CvMediaActionState> {
  await requireAdmin();
  const n = Number(id);
  if (!Number.isSafeInteger(n) || n <= 0) return { error: "Invalid id.", success: null };
  try {
    await pool.query(`UPDATE cv_media SET is_ready = TRUE WHERE id = $1`, [n]);
  } catch (err) {
    console.error("[finalizeMedia] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }
  revalidatePath("/admin/media");
  return { error: null, success: "Media finalized." };
}

export async function deleteMedia(id: number): Promise<CvMediaActionState> {
  await requireAdmin();
  const n = Number(id);
  if (!Number.isSafeInteger(n) || n <= 0) return { error: "Invalid id.", success: null };
  // Resolve the storage key for this record so we can search references.
  const { rows: mediaRows } = await pool.query<{ storage_key: string }>(
    `SELECT storage_key FROM cv_media WHERE id = $1`,
    [n]
  );
  if (mediaRows.length === 0) return { error: "Media not found.", success: null };
  const storageKey = mediaRows[0].storage_key;
  // ON DELETE RESTRICT equivalent: refuse if referenced by a cv_item body (storage key or id)
  // or by a project screenshot path.
  const { rows: refRows } = await pool.query<{ c: string }>(
    `SELECT (SELECT count(*) FROM cv_items WHERE body::text LIKE $1 OR body::text LIKE $2)
            + (SELECT count(*) FROM nexus_projects WHERE screenshot_path = $3 OR screenshot_path LIKE $4) AS c`,
    [`%${storageKey}%`, `%${n}%`, storageKey, `%${storageKey}%`]
  );
  if (Number(refRows[0]?.c ?? 0) > 0) {
    return { error: "Media is in use; remove references first.", success: null };
  }
  try {
    await pool.query(`DELETE FROM cv_media WHERE id = $1`, [n]);
  } catch (err) {
    console.error("[deleteMedia] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }
  revalidatePath("/admin/media");
  return { error: null, success: "Media deleted." };
}
