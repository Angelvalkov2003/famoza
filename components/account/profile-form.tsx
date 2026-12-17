"use client";

import { updateProfile } from "@/app/(site)/account-actions";
import type { FormState } from "@/lib/admin/form";
import { useFormAction } from "@/lib/use-form-action";
import type { Profile } from "@/lib/account/profile";
import { FormMessage } from "./fields";
import { ProfileFields } from "./profile-fields";

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, onSubmit, pending] = useFormAction<FormState>(updateProfile, { error: null });
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <ProfileFields type={profile.account_type} values={profile} />
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "Запазване…" : "Запази данните"}
      </button>
    </form>
  );
}
