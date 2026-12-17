import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/logo";
import { isAdmin } from "@/lib/admin/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Вход" };

export default async function AdminLoginPage({ searchParams }: PageProps<"/admin/vhod">) {
  if (await isAdmin()) redirect("/admin");
  const next = (await searchParams).next;
  return (
    <div className="on-dark flex flex-1 items-center justify-center bg-navy px-4 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center text-white">
          <Logo />
        </div>
        <div className="on-light bg-white p-6 text-ink sm:p-8">
          <p className="eyebrow">Админ панел</p>
          <h1 className="mt-1 mb-6 text-xl font-bold">Вход</h1>
          <LoginForm next={typeof next === "string" ? next : "/admin"} />
        </div>
      </div>
    </div>
  );
}
