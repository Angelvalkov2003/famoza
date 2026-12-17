import type { Metadata } from "next";
import { CategoryForm } from "@/components/admin/category-form";
import { AdminPageHeader } from "@/components/admin/page-header";
import { SetupNotice } from "@/components/admin/setup-notice";
import { categoryOptions } from "@/lib/admin/category-options";
import { getAdminCategories } from "@/lib/admin/data";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Нова категория" };

export default async function NewCategoryPage({ searchParams }: PageProps<"/admin/kategorii/nova">) {
  if (!isSupabaseConfigured) return <SetupNotice />;
  const [categories, sp] = await Promise.all([getAdminCategories(), searchParams]);
  const parentId = typeof sp.roditel === "string" ? sp.roditel : null;
  const parent = categories.find((c) => c.id === parentId);
  return (
    <>
      <AdminPageHeader eyebrow="Категории" title={parent ? `Нова подкатегория в „${parent.name}“` : "Нова категория"} />
      <CategoryForm parents={categoryOptions(categories)} defaultParentId={parent?.id ?? null} />
    </>
  );
}
