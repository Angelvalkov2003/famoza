"use client";

import Link from "next/link";
import { useState } from "react";
import { Building2, User } from "lucide-react";
import { signUp } from "@/app/(site)/account-actions";
import type { FormState } from "@/lib/admin/form";
import { useFormAction } from "@/lib/use-form-action";
import { FormMessage, TextField } from "./fields";
import { ProfileFields } from "./profile-fields";

export function SignUpForm() {
  const [state, onSubmit, pending] = useFormAction<FormState>(signUp, { error: null });
  const [type, setType] = useState<"individual" | "company">("individual");

  if (state.ok) return <FormMessage state={state} />;

  return (
    <form onSubmit={onSubmit} className="space-y-6 border border-line bg-white p-5 sm:p-6">
      <fieldset>
        <legend className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-muted">Тип акаунт</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {(
            [
              ["individual", "Частно лице", "Цени на дребно", User],
              ["company", "Фирма", "Виждате и цени на едро", Building2],
            ] as const
          ).map(([value, title, sub, Icon]) => (
            <label
              key={value}
              className={`flex cursor-pointer items-start gap-3 border p-4 ${
                type === value ? "border-ink bg-surface" : "border-line hover:border-line-strong"
              }`}
            >
              <input
                type="radio"
                name="account_type"
                value={value}
                checked={type === value}
                onChange={() => setType(value)}
                className="mt-1 size-4 accent-[#a84f0c]"
              />
              <Icon className="size-5 shrink-0 text-accent-ink" aria-hidden="true" />
              <span>
                <span className="block text-sm font-semibold">{title}</span>
                <span className="block text-xs text-ink-muted">{sub}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-muted">Вход в сайта</legend>
        <TextField label="Имейл" name="email" type="email" required autoComplete="email" inputMode="email" />
        <TextField
          label="Парола"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          hint="Поне 8 знака."
        />
      </fieldset>

      <ProfileFields type={type} />

      <FormMessage state={state} />
      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? "Създаване…" : "Създай акаунт"}
      </button>
      <p className="text-center text-sm text-ink-muted">
        Вече имате акаунт?{" "}
        <Link href="/vhod" className="font-semibold text-accent-ink underline underline-offset-4">
          Вход
        </Link>
      </p>
    </form>
  );
}
