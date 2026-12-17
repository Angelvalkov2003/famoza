import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/account/fields";
import { SignUpForm } from "@/components/account/sign-up-form";
import { getSessionUser } from "@/lib/supabase/session";

export const metadata: Metadata = { title: "Регистрация", robots: { index: false } };

export default async function SignUpPage() {
  if (await getSessionUser()) redirect("/profil");
  return (
    <AuthShell eyebrow="Акаунт" title="Регистрация">
      <p className="mb-6 text-sm text-ink-muted">
        Изберете дали поръчвате като частно лице или като фирма. Фирмените акаунти виждат цени на едро веднага след
        регистрацията.
      </p>
      <SignUpForm />
    </AuthShell>
  );
}
