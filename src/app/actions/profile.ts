"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";

export type ProfileActionState = {
  error: string | null;
  success: string | null;
};

const SAVE_FAILED = "The change could not be saved. Please try again.";

function revalidateProfilePaths() {
  revalidatePath("/admin");
  revalidatePath("/admin/profile");
  revalidatePath("/");
  revalidatePath("/cv");
}

export async function updateProfile(formData: FormData): Promise<ProfileActionState> {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const headline = String(formData.get("headline") ?? "").trim();
  const summary = String(formData.get("summary") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim();
  const availability = String(formData.get("availability") ?? "").trim();
  const photoUrl = String(formData.get("photoUrl") ?? "").trim();
  const socialRaw = String(formData.get("social") ?? "[]").trim();

  // Validate required fields
  if (!name) {
    return { error: "Name is required.", success: null };
  }

  // Validate social links JSON format and URLs
  let social: { label: string; href: string }[] = [];
  try {
    const parsed = JSON.parse(socialRaw);
    if (!Array.isArray(parsed)) {
      return { error: "Social links must be a JSON array.", success: null };
    }
    for (const link of parsed) {
      if (
        typeof link !== "object" ||
        link === null ||
        typeof link.label !== "string" ||
        typeof link.href !== "string"
      ) {
        return { error: "Each social link must be { label: string, href: string }.", success: null };
      }
      // Validate href: allow http:, https:, or relative / paths; reject javascript:, data:, and invalid URLs
      const href = link.href.trim();
      if (!href) {
        return { error: "Social link href cannot be empty.", success: null };
      }
      try {
        if (href.startsWith("/")) {
          // Relative path is allowed
        } else {
          const url = new URL(href);
          if (url.protocol !== "http:" && url.protocol !== "https:") {
            return {
              error: "Social link href must use http:, https:, or a relative path starting with /.",
              success: null,
            };
          }
        }
      } catch {
        return {
          error: "Social link href must use http:, https:, or a relative path starting with /.",
          success: null,
        };
      }
    }
    social = parsed;
  } catch {
    return { error: "Invalid JSON format for social links.", success: null };
  }

  // Validate photoUrl the same way if non-empty
  if (photoUrl) {
    try {
      if (photoUrl.startsWith("/")) {
        // Relative path is allowed
      } else {
        const url = new URL(photoUrl);
        if (url.protocol !== "http:" && url.protocol !== "https:") {
          return { error: "Photo URL must use http:, https:, or a relative path starting with /.", success: null };
        }
      }
    } catch {
      return { error: "Photo URL must use http:, https:, or a relative path starting with /.", success: null };
    }
  }

  // Update profile in cv_items
  try {
    const { rowCount } = await pool.query(
      `UPDATE cv_items
       SET body = $1::jsonb,
           version = version + 1,
           updated_at = NOW()
       WHERE section = 'profile'`,
      [JSON.stringify({ name, headline, summary, location, availability, photoUrl, social })]
    );

    if (rowCount !== 1) {
      return { error: SAVE_FAILED, success: null };
    }
  } catch (err) {
    console.error("[updateProfile] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }

  revalidateProfilePaths();
  return { error: null, success: "Profile updated." };
}
