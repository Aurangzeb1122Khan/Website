import { pool } from "@/lib/postgres";

/**
 * AUTHORIZATION rule: who counts as an admin?
 * The role flag lives in admin_users.role, set only by the project owner.
 * Replaces Supabase Auth app_metadata.role check.
 */
export async function isAdmin(
  userId: string | null | undefined
): Promise<boolean> {
  if (!userId) return false;

  const result = await pool.query<{ role: string }>(
    `SELECT role FROM admin_users WHERE id = $1 LIMIT 1`,
    [userId]
  );

  return result.rows.length === 1 && result.rows[0].role === "admin";
}