"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, createSessionToken, safeEqual } from "@/lib/admin/session";

export type LoginState = { error: string | null };

// Best-effort brute-force brake. In-memory, so it resets per server instance;
// together with the delay below it makes guessing a long password impractical.
const attempts = new Map<string, { count: number; until: number }>();
const MAX_ATTEMPTS = 5;
const LOCK_MS = 15 * 60 * 1000;

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Buffer.from(digest).toString("hex");
}

/** Only same-site admin paths are allowed as redirect targets. */
function safeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin";
}

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return { error: "ADMIN_PASSWORD не е зададена на сървъра." };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const entry = attempts.get(ip);
  if (entry && entry.until > now && entry.count >= MAX_ATTEMPTS) {
    return { error: "Твърде много грешни опити. Опитайте отново след 15 минути." };
  }

  const password = String(formData.get("password") ?? "");
  // Compare hashes so the comparison time does not depend on the password length.
  const ok = safeEqual(await sha256(password), await sha256(expected));

  if (!ok) {
    const count = entry && entry.until > now ? entry.count + 1 : 1;
    attempts.set(ip, { count, until: now + LOCK_MS });
    await new Promise((r) => setTimeout(r, 600));
    return { error: "Грешна парола." };
  }

  attempts.delete(ip);
  const { token, expires } = await createSessionToken();
  (await cookies()).set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
  redirect(safeNext(formData.get("next")));
}

export async function logout(): Promise<void> {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/vhod");
}
