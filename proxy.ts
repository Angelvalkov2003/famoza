import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin/session";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// 1. /admin: optimistic check that keeps signed-out visitors away from admin pages.
//    Every admin page and server action still calls requireAdmin() (lib/admin/auth.ts).
// 2. Everything else: refreshes the customer's Supabase session cookie when it is about
//    to expire (Server Components cannot write cookies). Pages still verify the user themselves.
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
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

  // No Supabase yet, or no customer session cookie: nothing to refresh.
  if (!supabaseUrl || !supabaseKey || !request.cookies.getAll().some((c) => c.name.startsWith("sb-"))) {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list, headers) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });
  await supabase.auth.getClaims();
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|mock/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|pdf)$).*)"],
};
