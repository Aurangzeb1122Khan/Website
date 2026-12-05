import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { env } from "@/lib/env";
import { isAdmin } from "@/lib/roles";
import { secureCookieOptions } from "@/lib/auth-cookies";

/**
 * Runs BEFORE /admin and /login pages load. Two jobs:
 * 1. Refresh the login session (Server Components are not allowed to write cookies).
 * 2. A fast first check: send visitors who are not admins away from /admin.
 * This is only the first lock. requireAdmin() in each page/action is the real one.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(env.supabaseUrl, env.supabasePublishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, secureCookieOptions(options))
        );
      },
    },
  });

  const { data } = await supabase.auth.getUser();
  const admin = isAdmin(data.user);
  const { pathname } = request.nextUrl;

  const redirectTo = (path: string) => {
    const redirectResponse = NextResponse.redirect(new URL(path, request.url));
    // keep any refreshed session cookies on the redirect
    response.cookies.getAll().forEach((cookie) => redirectResponse.cookies.set(cookie));
    return redirectResponse;
  };

  if (pathname.startsWith("/admin") && !admin) return redirectTo("/login");
  if (pathname === "/login" && admin) return redirectTo("/admin");

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/login"],
};