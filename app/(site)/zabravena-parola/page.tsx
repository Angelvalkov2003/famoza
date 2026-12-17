import type { Metadata } from "next";
import { AuthShell } from "@/components/account/fields";
import { ForgotPasswordForm } from "@/components/account/password-forms";

export const metadata: Metadata = { title: "Забравена парола", robots: { index: false } };

export default async function ForgotPasswordPage({ searchParams }: PageProps<"/zabravena-parola">) {
  const sp = await searchParams;
  return (
    <AuthShell eyebrow="Акаунт" title="Забравена парола">
      {sp.greshka === "link" && (
        <p role="alert" className="mb-4 border-l-4 border-bad bg-white p-3 text-sm text-bad">
          Линкът е изтекъл или вече е използван. Поискайте нов.
        </p>
      )}
      <p className="mb-6 text-sm text-ink-muted">Въведете имейла на акаунта. Ще ви изпратим линк за нова парола.</p>
      <ForgotPasswordForm />
    </AuthShell>
  );
}
