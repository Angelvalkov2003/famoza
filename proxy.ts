import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin/session";

// Optimistic check: keeps signed-out visitors away from /admin pages.
// Every admin page and server action still calls requireAdmin() (lib/admin/auth.ts).
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname === "/admin/vhod") return NextResponse.next();

  if (!(await verifySessionToken(request.cookies.get(ADMIN_COOKIE)?.value))) {
    const login = new URL("/admin/vhod", request.url);
    if (pathname !== "/admin") login.searchParams.set("next", pathname + search);
    return NextResponse.redirect(login);
  }

  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
