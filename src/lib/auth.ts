import { cache } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createSupabaseAuthClient } from "@/lib/supabase-auth";
import { isAdmin } from "@/lib/roles";

export type AdminUser = { id: string; email: string };

/**
 * THE gatekeeper. Call it at the top of EVERY admin page and EVERY admin Server Action.
 * - getUser() asks the Supabase Auth server to verify the session (cookies can be forged).
 * - Not logged in, or not an admin -> redirect to /login. Nothing below it runs.
 */
export const requireAdmin = cache(async (): Promise<AdminUser> => {
  // Session checks must happen at request time, never while Next prepares the static shell.
  await connection();

  const supabase = await createSupabaseAuthClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user || !isAdmin(data.user)) {
    redirect("/login");
  }

  return { id: data.user.id, email: data.user.email ?? "" };
});