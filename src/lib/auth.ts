import { cache } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME, validateSession } from "@/lib/postgres-session";
import { pool } from "@/lib/postgres";

export type AdminUser = { id: string; email: string };

export const requireAdmin = cache(async (): Promise<AdminUser> => {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) redirect("/login");

  const userId = await validateSession(token);
  if (!userId) redirect("/login");

  const result = await pool.query<{ id: string; email: string }>(
    `SELECT id, email FROM admin_users WHERE id = $1`,
    [userId]
  );

  if (result.rows.length === 0) redirect("/login");

  return { id: result.rows[0].id, email: result.rows[0].email };
});