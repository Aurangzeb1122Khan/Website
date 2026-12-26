import { cookies } from "next/headers";
import crypto from "node:crypto";
import { pool } from "@/lib/postgres";

export const SESSION_COOKIE_NAME = "nexus_session";
export const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export async function createSession(userId: string): Promise<string> {
  const token = generateSessionToken();
  const tokenHash = sha256Hex(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await pool.query(
    `INSERT INTO sessions (id, user_id, expires_at)
     VALUES ($1, $2, $3)`,
    [tokenHash, userId, expiresAt]
  );

  return token;
}

export async function validateSession(token: string): Promise<string | null> {
  if (!token) return null;
  const tokenHash = sha256Hex(token);

  const result = await pool.query<{ user_id: string; expires_at: Date }>(
    `SELECT user_id, expires_at FROM sessions WHERE id = $1`,
    [tokenHash]
  );

  if (result.rows.length === 0) return null;
  const row = result.rows[0];
  if (new Date(row.expires_at) < new Date()) {
    await pool.query(`DELETE FROM sessions WHERE id = $1`, [tokenHash]);
    return null;
  }
  return row.user_id;
}

export async function deleteSession(token: string): Promise<void> {
  if (!token) return;
  const tokenHash = sha256Hex(token);
  await pool.query(`DELETE FROM sessions WHERE id = $1`, [tokenHash]);
}

export async function getSessionToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE_NAME)?.value ?? null;
}