"use client";

import Link from "next/link";
import { signIn } from "@/app/(site)/account-actions";
import type { FormState } from "@/lib/admin/form";
import { useFormAction } from "@/lib/use-form-action";
import { FormMessage, TextField } from "./fields";

export function SignInForm({ next }: { next: string }) {
  const [state, onSubmit, pending] = useFormAction<FormState>(signIn, { error: null });
  return (
    <form onSubmit={onSubmit} className="space-y-4 border border-line bg-white p-5 sm:p-6">
      <input type="hidden" name="next" value={next} />
      <TextField label="Имейл" name="email" type="email" required autoComplete="email" inputMode="email" />
      <TextField label="Парола" name="password" type="password" required autoComplete="current-password" />
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? "Влизане…" : "Вход"}
      </button>
      <p className="text-center text-sm">
        <Link href="/zabravena-parola" className="font-semibold text-accent-ink underline underline-offset-4">
          Забравена парола
        </Link>
      </p>
    </form>
  );
}
