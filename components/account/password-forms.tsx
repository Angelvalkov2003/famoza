"use client";

import { requestPasswordReset, setNewPassword } from "@/app/(site)/account-actions";
import type { FormState } from "@/lib/admin/form";
import { useFormAction } from "@/lib/use-form-action";
import { FormMessage, TextField } from "./fields";

export function ForgotPasswordForm() {
  const [state, onSubmit, pending] = useFormAction<FormState>(requestPasswordReset, { error: null });
  if (state.ok) return <FormMessage state={state} />;
  return (
    <form onSubmit={onSubmit} className="space-y-4 border border-line bg-white p-5 sm:p-6">
      <TextField label="Имейл" name="email" type="email" required autoComplete="email" inputMode="email" />
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? "Изпращане…" : "Изпрати линк за нова парола"}
      </button>
    </form>
  );
}

export function NewPasswordForm() {
  const [state, onSubmit, pending] = useFormAction<FormState>(setNewPassword, { error: null });
  return (
    <form onSubmit={onSubmit} className="space-y-4 border border-line bg-white p-5 sm:p-6">
      <TextField label="Нова парола" name="password" type="password" required minLength={8} autoComplete="new-password" hint="Поне 8 знака." />
      <TextField label="Повторете паролата" name="password2" type="password" required minLength={8} autoComplete="new-password" />
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? "Запазване…" : "Запази новата парола"}
      </button>
    </form>
  );
}
