import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { Flash } from "@/components/admin/flash";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ProductForm } from "@/components/admin/product-form";
import { ProductMedia } from "@/components/admin/product-media";
import { SetupNotice } from "@/components/admin/setup-notice";
import { categoryOptions } from "@/lib/admin/category-options";
import { getAdminBrands, getAdminCategories, getAdminProduct } from "@/lib/admin/data";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Редакция на продукт" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditProductPage({ params, searchParams }: PageProps<"/admin/produkti/[id]">) {
  if (!isSupabaseConfigured) return <SetupNotice />;
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!UUID.test(id)) notFound();
  const [product, categories, brands] = await Promise.all([getAdminProduct(id), getAdminCategories(), getAdminBrands()]);
  if (!product) notFound();

  return (
    <>
      <AdminPageHeader
        eyebrow={`Продукти · ${product.sku}`}
        title={product.name}
        actions={
          product.is_active ? (
            <Link href={`/produkt/${product.slug}`} target="_blank" className="btn-outline">
              <ExternalLink className="size-4" aria-hidden="true" /> Виж в сайта
            </Link>
          ) : null
        }
      />
      <Flash ok={sp.ok} error={sp.greshka} />
      <div className="grid max-w-6xl gap-6 xl:grid-cols-[minmax(0,1fr)_26rem]">
        <ProductForm product={product} categories={categoryOptions(categories)} brands={brands} />
        <ProductMedia product={product} />
      </div>
    </>
  );
}
