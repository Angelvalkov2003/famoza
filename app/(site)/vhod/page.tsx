import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/account/fields";
import { SignInForm } from "@/components/account/sign-in-form";
import { getSessionUser } from "@/lib/supabase/session";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Вход", robots: { index: false } };

export default async function SignInPage({ searchParams }: PageProps<"/vhod">) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : "/profil";
  if (await getSessionUser()) redirect("/profil");

  return (
    <AuthShell eyebrow="Акаунт" title="Вход">
      {!isSupabaseConfigured && (
        <p className="mb-4 border-l-4 border-warn bg-white p-3 text-sm">
          Демо режим: акаунтите ще работят след свързване на базата. Дотогава можете да поръчвате като гост.
        </p>
      )}
      <div className="grid gap-6 lg:grid-cols-[1fr_16rem]">
        <SignInForm next={next} />
        <div className="space-y-3 text-sm">
          <p className="font-semibold">Нямате акаунт?</p>
          <p className="text-ink-muted">
            С акаунт данните ви се попълват сами и следите поръчките си. Фирмите виждат и цени на едро.
          </p>
          <Link href="/registratsiya" className="btn-outline w-full">
            Регистрация
          </Link>
          <p className="text-ink-muted">
            Можете да поръчате и{" "}
            <Link href="/kolichka" className="font-semibold text-accent-ink underline underline-offset-4">
              без акаунт
            </Link>
            .
          </p>
        </div>
      </div>
    </AuthShell>
  );
}
