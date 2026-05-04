import { useMemo } from 'react';
import type { NormalizedListingEntry } from '@/api/types';

export interface DerivedCategory {
  id: string;
  name: string;
  slug: string;
  count: number;
}

/**
 * v1 workaround: the API doesn't expose a public categories endpoint, so we
 * derive a flat category list (with counts) from the bulk listing fetch.
 * TODO(api): replace with `GET /api/categories` once it's added server-side.
 */
export function useDerivedCategories(entries: NormalizedListingEntry[] | undefined): DerivedCategory[] {
  return useMemo(() => {
    if (!entries) return [];
    const byId = new Map<string, DerivedCategory>();
    for (const e of entries) {
      const existing = byId.get(e.categoryId);
      if (existing) existing.count += 1;
      else byId.set(e.categoryId, { id: e.categoryId, name: e.categoryName, slug: e.categorySlug, count: 1 });
    }
    return Array.from(byId.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [entries]);
}
