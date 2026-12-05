import type { CookieOptions } from "@supabase/ssr";

/**
 * Session cookies for NEXUS. httpOnly means browser JavaScript can never read
 * the login tokens, so even an XSS bug could not steal them.
 */
export function secureCookieOptions(options?: CookieOptions): CookieOptions {
  return {
    ...options,
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  };
}