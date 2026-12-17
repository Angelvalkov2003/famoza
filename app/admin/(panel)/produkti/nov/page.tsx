import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ProductForm } from "@/components/admin/product-form";
import { SetupNotice } from "@/components/admin/setup-notice";
import { categoryOptions } from "@/lib/admin/category-options";
import { getAdminBrands, getAdminCategories } from "@/lib/admin/data";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Нов продукт" };

export default async function NewProductPage() {
  if (!isSupabaseConfigured) return <SetupNotice />;
  const [categories, brands] = await Promise.all([getAdminCategories(), getAdminBrands()]);
  return (
    <>
      <AdminPageHeader eyebrow="Продукти" title="Нов продукт" />
      <p className="mb-5 text-sm text-ink-muted">Снимките и PDF файловете се добавят след първото запазване.</p>
      <div className="max-w-4xl">
        <ProductForm categories={categoryOptions(categories)} brands={brands} />
      </div>
    </>
  );
}
