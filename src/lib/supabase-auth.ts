import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { env } from "@/lib/env";
import { secureCookieOptions } from "@/lib/auth-cookies";

/**
 * Supabase client that knows WHO is logged in (it reads the session cookie).
 * Use it only in Server Actions and server-only helpers.
 * For public pages keep using createSupabaseServerClient() (no cookies, stays fast).
 */
export async function createSupabaseAuthClient() {
  const cookieStore = await cookies();

  return createServerClient(env.supabaseUrl, env.supabasePublishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, secureCookieOptions(options))
          );
        } catch {
          // Server Components cannot set cookies. proxy.ts refreshes the session instead.
        }
      },
    },
  });
}