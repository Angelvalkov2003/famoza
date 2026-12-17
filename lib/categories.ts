// Pure helpers for the unlimited-depth category tree (PLAN.md section 9.1).
// They take a flat list (as it comes from the database) and never mutate it.

import type { Category, CategoryNode } from "./types";

const bySortOrder = (a: Category, b: Category) =>
  a.sort_order - b.sort_order || a.name.localeCompare(b.name, "bg");

/**
 * Builds the tree from a flat list. Inactive categories hide their whole subtree
 * (pass includeInactive for the admin, which must see everything).
 * Orphans (parent missing or inactive) are dropped, and cycles cannot loop forever
 * because each node is attached at most once.
 */
export function buildTree(
  categories: readonly Category[],
  { includeInactive = false }: { includeInactive?: boolean } = {},
): CategoryNode[] {
  const active = includeInactive ? categories.slice() : categories.filter((c) => c.is_active);
  const childrenOf = new Map<string | null, Category[]>();
  for (const c of active) {
    const list = childrenOf.get(c.parent_id) ?? [];
    list.push(c);
    childrenOf.set(c.parent_id, list);
  }

  const seen = new Set<string>();
  const attach = (parentId: string | null, parentPath: string[], depth: number): CategoryNode[] =>
    (childrenOf.get(parentId) ?? [])
      .slice()
      .sort(bySortOrder)
      .filter((c) => !seen.has(c.id))
      .map((c) => {
        seen.add(c.id);
        const path = [...parentPath, c.slug];
        return { ...c, path, depth, children: attach(c.id, path, depth + 1) };
      });

  return attach(null, [], 0);
}

/** Depth-first walk over a tree. */
export function* walk(nodes: readonly CategoryNode[]): Generator<CategoryNode> {
  for (const n of nodes) {
    yield n;
    yield* walk(n.children);
  }
}

export function findNode(tree: readonly CategoryNode[], id: string): CategoryNode | null {
  for (const n of walk(tree)) if (n.id === id) return n;
  return null;
}

/** The id of a category plus the ids of all its descendants. */
export function getDescendantIds(node: CategoryNode): string[] {
  return [...walk([node])].map((n) => n.id);
}

/**
 * Resolves a URL slug chain (e.g. ["keremidi", "bramac"]) to the list of nodes
 * from the root down. Returns null when any segment does not match.
 */
export function getPathBySlugs(
  tree: readonly CategoryNode[],
  slugs: readonly string[],
): CategoryNode[] | null {
  const trail: CategoryNode[] = [];
  let level: readonly CategoryNode[] = tree;
  for (const slug of slugs) {
    const next = level.find((n) => n.slug === slug);
    if (!next) return null;
    trail.push(next);
    level = next.children;
  }
  return trail.length ? trail : null;
}

/** Root-to-node chain for a category id (for breadcrumbs on product pages). */
export function getAncestors(tree: readonly CategoryNode[], id: string): CategoryNode[] {
  const search = (nodes: readonly CategoryNode[], trail: CategoryNode[]): CategoryNode[] | null => {
    for (const n of nodes) {
      const next = [...trail, n];
      if (n.id === id) return next;
      const found = search(n.children, next);
      if (found) return found;
    }
    return null;
  };
  return search(tree, []) ?? [];
}

export function categoryHref(node: Pick<CategoryNode, "path">): string {
  return `/kategoriya/${node.path.map(encodeURIComponent).join("/")}`;
}

/** Depth-first flat list with depth, e.g. for an indented <select>. */
export function flattenTree(tree: readonly CategoryNode[]): CategoryNode[] {
  return [...walk(tree)];
}
