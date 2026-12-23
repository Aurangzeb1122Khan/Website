import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";

/**
 * Server-only Supabase client using the SERVICE ROLE key.
 * Bypasses RLS — use only inside protected server actions for privileged RPCs.
 * Never import this in client components or expose the key to the browser.
 */
export function createSupabaseServiceClient() {
  return createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
