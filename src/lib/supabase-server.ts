import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/evn";

/**
 * Supabase client for Server Components and Server Actions.
 * Uses the PUBLISHABLE key, so every query still goes through Row Level Security.
 * Never put a service-role / secret key in NEXT_PUBLIC_ variables or browser code.
 */
export function createSupabaseServerClient() {
  return createClient(env.supabaseUrl, env.supabasePublishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}