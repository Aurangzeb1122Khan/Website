import { pool } from "@/lib/postgres";

/**
 * Server-only Postgres client using the shared pool.
 * Bypasses app-level RLS — use only inside protected server actions.
 * Never import in client components.
 */
export function createPostgresClient() {
  return pool;
}