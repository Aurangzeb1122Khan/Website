/**
 * Session cookie options. Plain object (Next's cookie store accepts this shape
 * directly), so no Supabase types are needed here.
 */
export interface SessionCookieOptions {
  path: string;
  httpOnly: boolean;
  sameSite: "lax" | "strict" | "none";
  secure: boolean;
  maxAge?: number;
  expires?: Date;
  domain?: string;
  partitioned?: boolean;
}

/**
 * Session cookies for NEXUS. httpOnly means browser JavaScript can never read
 * the login tokens, so even an XSS bug could not steal them.
 */
export function secureCookieOptions(
  options?: Partial<SessionCookieOptions>
): SessionCookieOptions {
  return {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    ...options,
  };
}