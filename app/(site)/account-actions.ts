"use server";

// Customer accounts (PLAN.md section 6): Supabase Auth with e-mail + password.

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSessionClient, getSessionUser } from "@/lib/supabase/session";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { isValidEik } from "@/lib/eik";
import { optStr, str, type FormState } from "@/lib/admin/form";

const NOT_READY = "Акаунтите ще работят след свързване на базата (Supabase).";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[+\d][\d\s()/-]{5,19}$/;

/** Only same-site paths, never "//evil.com" or the admin panel. */
function safeNext(raw: string): string {
  return raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/admin") ? raw : "/profil";
}

function authError(message: string, code?: string): string {
  if (code === "invalid_credentials" || /invalid login credentials/i.test(message)) return "Грешен имейл или парола.";
  if (code === "user_already_exists" || /already registered/i.test(message)) {
    return "Вече има акаунт с този имейл. Влезте или използвайте „Забравена парола“.";
  }
  if (code === "email_not_confirmed") return "Имейлът още не е потвърден. Проверете пощата си.";
  if (code === "weak_password") return "Паролата е твърде слаба. Използвайте поне 8 знака, с букви и цифри.";
  if (code === "over_request_rate_limit" || code === "over_email_send_rate_limit" || /rate limit/i.test(message)) {
    return "Твърде много опити. Опитайте отново след няколко минути.";
  }
  if (/check constraint|database error saving new user/i.test(message)) {
    return "Данните на фирмата не са приети. Проверете името на фирмата и ЕИК.";
  }
  return "Нещо се обърка. Опитайте отново.";
}

type ProfileFields = Record<string, string | null>;

/** Validates the profile part of registration and of the profile page. */
function readProfile(fd: FormData, type: "individual" | "company"): { data?: ProfileFields; error?: string } {
  const data: ProfileFields = {
    first_name: str(fd, "first_name"),
    last_name: str(fd, "last_name"),
    phone: str(fd, "phone"),
    address: optStr(fd, "address"),
  };
  if (!data.first_name || !data.last_name) return { error: "Попълнете име и фамилия." };
  if (!PHONE.test(data.phone ?? "")) return { error: "Въведете валиден телефон." };

  if (type === "company") {
    const eik = str(fd, "eik").replace(/\s/g, "");
    Object.assign(data, {
      company_name: str(fd, "company_name"),
      eik,
      vat_number: optStr(fd, "vat_number")?.replace(/\s/g, "").toUpperCase() ?? null,
      mol: str(fd, "mol"),
      company_address: str(fd, "company_address"),
    });
    if (!data.company_name) return { error: "Попълнете името на фирмата." };
    if (!isValidEik(eik)) return { error: "ЕИК не е валиден. Проверете цифрите (9 или 13)." };
    if (data.vat_number && !/^BG\d{9,10}$/.test(data.vat_number)) return { error: "ДДС номерът трябва да е във вида BG123456789." };
    if (!data.mol) return { error: "Попълнете МОЛ." };
    if (!data.company_address) return { error: "Попълнете адреса по регистрация." };
  }
  return { data };
}

export async function signIn(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return { error: NOT_READY };
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!EMAIL.test(email) || !password) return { error: "Въведете имейл и парола." };

  const supabase = await getSessionClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: authError(error.message, error.code) };
  revalidatePath("/", "layout");
  redirect(safeNext(str(fd, "next")));
}

export async function signUp(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return { error: NOT_READY };
  const type = fd.get("account_type") === "company" ? "company" : "individual";
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!EMAIL.test(email)) return { error: "Въведете валиден имейл." };
  if (password.length < 8) return { error: "Паролата трябва да е поне 8 знака." };

  const profile = readProfile(fd, type);
  if (profile.error) return { error: profile.error };

  const supabase = await getSessionClient();
  // The profile row is created from this metadata by the on_auth_user_created trigger (supabase/schema.sql).
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { account_type: type, ...profile.data } },
  });
  if (error) return { error: authError(error.message, error.code) };
  if (!data.session) {
    // "Confirm email" is still on in Supabase → Auth → Providers → Email (PLAN.md: it should be off).
    return { error: null, ok: "Акаунтът е създаден. Потвърдете имейла си от писмото, което ви изпратихме, и влезте." };
  }
  revalidatePath("/", "layout");
  redirect("/profil?nov=1");
}

export async function signOut(): Promise<void> {
  if (isSupabaseConfigured) {
    const supabase = await getSessionClient();
    await supabase.auth.signOut();
  }
  revalidatePath("/", "layout");
  redirect("/");
}

export async function requestPasswordReset(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return { error: NOT_READY };
  const email = str(fd, "email").toLowerCase();
  if (!EMAIL.test(email)) return { error: "Въведете валиден имейл." };
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const supabase = await getSessionClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${site}/auth/callback?next=/nova-parola`,
  });
  // Same answer whether or not the e-mail exists, so the form cannot be used to find customers.
  if (error && error.code !== "user_not_found") {
    if (/rate limit/i.test(error.message) || error.code?.startsWith("over_")) return { error: authError(error.message, error.code) };
    console.error("Password reset failed:", error.message);
  }
  return { error: null, ok: "Ако има акаунт с този имейл, ще получите писмо с линк за нова парола до няколко минути." };
}

export async function setNewPassword(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return { error: NOT_READY };
  if (!(await getSessionUser())) return { error: "Линкът е изтекъл. Поискайте нов от „Забравена парола“." };
  const password = String(fd.get("password") ?? "");
  if (password.length < 8) return { error: "Паролата трябва да е поне 8 знака." };
  if (password !== String(fd.get("password2") ?? "")) return { error: "Двете пароли не съвпадат." };
  const supabase = await getSessionClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.code === "same_password" ? "Новата парола е същата като старата." : authError(error.message, error.code) };
  redirect("/profil?ok=parola");
}

export async function updateProfile(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return { error: NOT_READY };
  const user = await getSessionUser();
  if (!user) return { error: "Влезте отново в профила си." };
  const supabase = await getSessionClient();
  const { data: current } = await supabase.from("profiles").select("account_type").eq("id", user.id).single();
  const type = current?.account_type === "company" ? "company" : "individual";

  const profile = readProfile(fd, type);
  if (profile.error) return { error: profile.error };
  // RLS + column grants: the customer may change only these fields of their own row, never account_type.
  const { error } = await supabase.from("profiles").update(profile.data!).eq("id", user.id);
  if (error) return { error: authError(error.message, error.code) };
  revalidatePath("/", "layout");
  return { error: null, ok: "Данните са запазени." };
}
