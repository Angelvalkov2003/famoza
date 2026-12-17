import { buildTree, flattenTree, getDescendantIds } from "@/lib/categories";
import type { Category } from "@/lib/types";

/** Every category as an indented option, without `excludeId` and its subtree (a category cannot move under itself). */
export function categoryOptions(categories: Category[], excludeId?: string) {
  const tree = buildTree(categories, { includeInactive: true });
  const flat = flattenTree(tree);
  const excluded = new Set<string>();
  if (excludeId) {
    const node = flat.find((n) => n.id === excludeId);
    if (node) getDescendantIds(node).forEach((id) => excluded.add(id));
  }
  return flat
    .filter((n) => !excluded.has(n.id))
    .map((n) => ({ id: n.id, label: n.is_active ? n.name : `${n.name} (скрита)`, depth: n.depth }));
}
