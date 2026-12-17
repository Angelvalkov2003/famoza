import { NextResponse, type NextRequest } from "next/server";
import { getSessionClient } from "@/lib/supabase/session";
import { isSupabaseConfigured } from "@/lib/supabase/server";

// Target of the links Supabase e-mails (password reset). Turns the one-time code into a session.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const rawNext = searchParams.get("next") ?? "/profil";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/profil";

  if (isSupabaseConfigured && code) {
    const supabase = await getSessionClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, origin));
  }
  return NextResponse.redirect(new URL("/zabravena-parola?greshka=link", origin));
}
