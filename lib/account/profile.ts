import "server-only";
import { cache } from "react";
import { getSessionClient, getSessionUser } from "@/lib/supabase/session";
import type { Viewer } from "@/lib/types";

export type AccountType = "individual" | "company";

export type Profile = {
  id: string;
  email: string;
  account_type: AccountType;
  first_name: string;
  last_name: string;
  phone: string;
  address: string | null;
  company_name: string | null;
  eik: string | null;
  vat_number: string | null;
  mol: string | null;
  company_address: string | null;
};

const COLUMNS =
  "id, account_type, first_name, last_name, phone, address, company_name, eik, vat_number, mol, company_address";

/** The signed-in customer's profile (own row through RLS), or null for guests. */
export const getProfile = cache(async (): Promise<Profile | null> => {
  const user = await getSessionUser();
  if (!user) return null;
  const supabase = await getSessionClient();
  const { data, error } = await supabase.from("profiles").select(COLUMNS).eq("id", user.id).maybeSingle();
  if (error) throw new Error(`Profile load failed: ${error.message}`);
  if (!data) return null;
  return { ...(data as Omit<Profile, "email">), email: user.email };
});

/** Who is looking: decides whether wholesale prices may be sent. */
export async function getViewer(): Promise<Viewer> {
  const profile = await getProfile();
  if (!profile) return "guest";
  return profile.account_type === "company" ? "company" : "individual";
}

export function displayName(p: Profile): string {
  if (p.account_type === "company" && p.company_name) return p.company_name;
  return [p.first_name, p.last_name].filter(Boolean).join(" ") || p.email;
}
