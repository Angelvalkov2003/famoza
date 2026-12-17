import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/account/fields";
import { NewPasswordForm } from "@/components/account/password-forms";
import { getSessionUser } from "@/lib/supabase/session";

export const metadata: Metadata = { title: "Нова парола", robots: { index: false } };

export default async function NewPasswordPage() {
  if (!(await getSessionUser())) redirect("/zabravena-parola?greshka=link");
  return (
    <AuthShell eyebrow="Акаунт" title="Нова парола">
      <NewPasswordForm />
    </AuthShell>
  );
}
