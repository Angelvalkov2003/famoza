import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryForm } from "@/components/admin/category-form";
import { AdminPageHeader } from "@/components/admin/page-header";
import { SetupNotice } from "@/components/admin/setup-notice";
import { categoryOptions } from "@/lib/admin/category-options";
import { getAdminCategories } from "@/lib/admin/data";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Редакция на категория" };

export default async function EditCategoryPage({ params }: PageProps<"/admin/kategorii/[id]">) {
  if (!isSupabaseConfigured) return <SetupNotice />;
  const [{ id }, categories] = await Promise.all([params, getAdminCategories()]);
  const category = categories.find((c) => c.id === id);
  if (!category) notFound();
  return (
    <>
      <AdminPageHeader eyebrow="Категории" title={`Редакция: ${category.name}`} />
      <CategoryForm category={category} parents={categoryOptions(categories, category.id)} />
    </>
  );
}
