import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { Flash } from "@/components/admin/flash";
import { AdminPageHeader } from "@/components/admin/page-header";
import { SetupNotice } from "@/components/admin/setup-notice";
import { getAdminCategories, type AdminCategory } from "@/lib/admin/data";
import { buildTree, categoryHref } from "@/lib/categories";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import type { CategoryNode } from "@/lib/types";
import { deleteCategory, moveCategory, toggleCategory } from "./actions";

export const metadata: Metadata = { title: "Категории" };

type Node = CategoryNode & { product_count?: number };

const iconBtn =
  "flex size-9 items-center justify-center rounded-xs text-ink-muted hover:bg-surface hover:text-ink disabled:pointer-events-none disabled:opacity-25";

function Row({ node, index, siblings, counts }: { node: Node; index: number; siblings: number; counts: Map<string, number> }) {
  const products = counts.get(node.id) ?? 0;
  const canDelete = node.children.length === 0 && products === 0;
  return (
    <li>
      <div
        className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line-soft bg-white py-2 pr-2"
        style={{ paddingLeft: `${0.75 + node.depth * 1.5}rem` }}
      >
        <div className="min-w-0 flex-1">
          <p className={`font-medium ${node.is_active ? "" : "text-ink-muted line-through decoration-1"}`}>
            {node.depth > 0 && <span className="mr-1.5 text-line-strong" aria-hidden="true">└</span>}
            {node.name}
            {!node.is_active && <span className="ml-2 text-xs font-semibold no-underline text-warn">скрита</span>}
          </p>
          <p className="text-xs text-ink-muted">
            {categoryHref(node)} · {products} продукта
            {node.children.length > 0 && ` · ${node.children.length} подкатегории`}
          </p>
        </div>

        <div className="flex items-center">
          <form action={moveCategory.bind(null, node.id, "up")}>
            <button type="submit" className={iconBtn} disabled={index === 0} aria-label={`Премести „${node.name}“ нагоре`}>
              <ArrowUp className="size-4" aria-hidden="true" />
            </button>
          </form>
          <form action={moveCategory.bind(null, node.id, "down")}>
            <button
              type="submit"
              className={iconBtn}
              disabled={index === siblings - 1}
              aria-label={`Премести „${node.name}“ надолу`}
            >
              <ArrowDown className="size-4" aria-hidden="true" />
            </button>
          </form>
          <form action={toggleCategory.bind(null, node.id, !node.is_active)}>
            <button type="submit" className={iconBtn} aria-label={node.is_active ? `Скрий „${node.name}“` : `Покажи „${node.name}“`}>
              {node.is_active ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
            </button>
          </form>
          <Link href={`/admin/kategorii/nova?roditel=${node.id}`} className={iconBtn} aria-label={`Добави подкатегория в „${node.name}“`}>
            <Plus className="size-4" aria-hidden="true" />
          </Link>
          <Link href={`/admin/kategorii/${node.id}`} className={iconBtn} aria-label={`Редактирай „${node.name}“`}>
            <Pencil className="size-4" aria-hidden="true" />
          </Link>
          <form action={deleteCategory.bind(null, node.id)}>
            <ConfirmSubmit
              message={`Да изтрия ли категорията „${node.name}“?`}
              className={`${iconBtn} hover:text-bad`}
              disabled={!canDelete}
              label={canDelete ? `Изтрий „${node.name}“` : `„${node.name}“ не може да се изтрие: има подкатегории или продукти`}
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </ConfirmSubmit>
          </form>
        </div>
      </div>
      {node.children.length > 0 && <Tree nodes={node.children} counts={counts} />}
    </li>
  );
}

function Tree({ nodes, counts }: { nodes: Node[]; counts: Map<string, number> }) {
  return (
    <ul>
      {nodes.map((n, i) => (
        <Row key={n.id} node={n} index={i} siblings={nodes.length} counts={counts} />
      ))}
    </ul>
  );
}

export default async function AdminCategoriesPage({ searchParams }: PageProps<"/admin/kategorii">) {
  const sp = await searchParams;
  const addButton = (
    <Link href="/admin/kategorii/nova" className="btn-primary">
      <Plus className="size-4" aria-hidden="true" /> Главна категория
    </Link>
  );

  if (!isSupabaseConfigured) {
    return (
      <>
        <AdminPageHeader eyebrow="Каталог" title="Категории" />
        <SetupNotice />
      </>
    );
  }

  const categories: AdminCategory[] = await getAdminCategories();
  const tree = buildTree(categories, { includeInactive: true });
  const counts = new Map(categories.map((c) => [c.id, c.product_count]));

  return (
    <>
      <AdminPageHeader eyebrow="Каталог" title="Категории" actions={addButton} />
      <Flash ok={sp.ok} error={sp.greshka} />
      <p className="mb-4 max-w-3xl text-sm text-ink-muted">
        Главните категории излизат в менюто на сайта в този ред. Всяка категория може да има подкатегории без
        ограничение в дълбочината. Скритата категория скрива и всичко под себе си. Категория с продукти или
        подкатегории не се трие: първо ги преместете или я скрийте.
      </p>
      {tree.length ? (
        <div className="border-t border-line-soft">
          <Tree nodes={tree} counts={counts} />
        </div>
      ) : (
        <p className="border border-dashed border-line-strong bg-white p-8 text-center text-sm text-ink-muted">
          Още няма категории. Добавете първата главна категория.
        </p>
      )}
    </>
  );
}
