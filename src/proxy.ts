import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, validateSession } from "@/lib/postgres-session";

export async function proxy(request: NextRequest) {
  const response = NextResponse.next({ request });

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const userId = token ? await validateSession(token) : null;
  const admin = !!userId;

  const { pathname } = request.nextUrl;

  const redirectTo = (path: string) => {
    const redirectResponse = NextResponse.redirect(new URL(path, request.url));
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