import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogView } from "@/components/catalog/catalog-view";
import { getCategoryTree } from "@/lib/catalog";
import { categoryHref, getDescendantIds, getPathBySlugs } from "@/lib/categories";
import { parseCatalogFilters } from "@/lib/search-params";

async function resolve(path: string[]) {
  const tree = await getCategoryTree();
  return getPathBySlugs(tree, path.map((s) => decodeURIComponent(s)));
}

export async function generateMetadata({ params }: PageProps<"/kategoriya/[...path]">): Promise<Metadata> {
  const trail = await resolve((await params).path);
  if (!trail) return {};
  const node = trail.at(-1)!;
  return {
    title: trail.map((n) => n.name).reverse().join(" – "),
    description: `${node.name}: покривни материали от склада на Фамоза-7 в София. Поръчка онлайн.`,
    alternates: { canonical: categoryHref(node) },
  };
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/kategoriya/[...path]">) {
  const [{ path }, sp] = await Promise.all([params, searchParams]);
  const trail = await resolve(path);
  if (!trail) notFound();

  const node = trail.at(-1)!;
  const parent = trail.at(-2);

  return (
    <CatalogView
      eyebrow={parent?.name ?? "Категория"}
      title={node.name}
      crumbs={[{ label: "Каталог", href: "/" }, ...trail.map((n) => ({ label: n.name, href: categoryHref(n) }))]}
      subcategories={node.children}
      categoryIds={getDescendantIds(node)}
      filters={parseCatalogFilters(sp)}
    />
  );
}
