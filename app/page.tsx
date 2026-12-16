import { CatalogView } from "@/components/catalog/catalog-view";
import { getCategoryTree } from "@/lib/catalog";
import { parseCatalogFilters } from "@/lib/search-params";

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const [tree, sp] = await Promise.all([getCategoryTree(), searchParams]);
  const filters = parseCatalogFilters(sp);

  return (
    <CatalogView
      hero
      eyebrow="Търговска дейност"
      title={
        <>
          Материали и аксесоари за <span className="text-accent">покрива</span>
        </>
      }
      intro="Керемиди, ламарина, хидроизолации, VELUX и улуци от склада ни в София. Изберете, добавете в количката и изпратете поръчка: ние ще се свържем с вас за потвърждение."
      subcategories={tree}
      filters={filters}
    />
  );
}
