import type { User } from "@supabase/supabase-js";

/**
 * AUTHORIZATION rule: who counts as an admin?
 * The flag lives in app_metadata, which only the project owner can change
 * (users CAN edit user_metadata, so never use that for permissions).
 */
export function isAdmin(user: Pick<User, "app_metadata"> | null | undefined) {
  return user?.app_metadata?.role === "admin";
}