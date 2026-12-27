"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";
import { validateMedia, readMediaFields, type MediaFields } from "@/lib/media";

export type CvMediaActionState = { error: string | null; success: string | null };
const SAVE_FAILED = "The change could not be saved. Please try again.";

export async function createMedia(
  _prevState: CvMediaActionState,
  formData: FormData
): Promise<CvMediaActionState> {
  await requireAdmin();
  const fields: MediaFields = readMediaFields(formData);
  const errors = validateMedia(fields);
  if (Object.keys(errors).length > 0) {
    return { error: "Please fix the highlighted fields.", success: null };
  }
  try {
    const { rowCount } = await pool.query(
      `INSERT INTO cv_media (storage_key, original_name, content_type, size_bytes, is_ready)
       VALUES ($1, $2, $3, $4, FALSE)`,
      [fields.storageKey, fields.originalName, fields.contentType, fields.sizeBytes]
    );
    if (rowCount !== 1) return { error: SAVE_FAILED, success: null };
  } catch (err) {
    console.error("[createMedia] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }
  revalidatePath("/admin/media");
  return { error: null, success: "Media record added." };
}
