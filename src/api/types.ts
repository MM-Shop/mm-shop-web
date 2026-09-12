import type { z } from 'zod';
import type {
  categoryNodeSchema,
  contactKindSchema,
  contactSchema,
  homeSettingsSchema,
  listingCriterionConfigSchema,
  listingEntrySchema,
  paginationSchema,
  productGroupDetailResponseSchema,
  productListResponseSchema,
  variantSchema,
} from './schemas';

// --- Server response types (raw, before normalization) ---

export type CategoryNode = z.infer<typeof categoryNodeSchema>;
export type ContactKind = z.infer<typeof contactKindSchema>;
export type Contact = z.infer<typeof contactSchema>;
export type HomeSettings = z.infer<typeof homeSettingsSchema>;
export type CriterionConfig = z.infer<typeof listingCriterionConfigSchema>;
export type RawListingEntry = z.infer<typeof listingEntrySchema>;
export type RawListResponse = z.infer<typeof productListResponseSchema>;
export type RawVariant = z.infer<typeof variantSchema>;
export type RawProductDetail = z.infer<typeof productGroupDetailResponseSchema>;
export type Pagination = z.infer<typeof paginationSchema>;

// --- The CriteriaValue discriminated union the UI consumes everywhere ---

export type CriteriaValue =
  | { valueType: 'color'; criteriaName: string; hex: string; label: string }
  | { valueType: 'string'; criteriaName: string; value: string }
  | { valueType: 'number'; criteriaName: string; value: number; unit?: string }
  | { valueType: 'boolean'; criteriaName: string; value: boolean };

// --- Normalized types (post-transform) ---

export interface ProductImage {
  hue: number;
  sat: number;
  glyph: string;
}

export interface VariantImage {
  id: string;
  url: string;
  sortOrder: number;
}

export interface NormalizedListingEntry {
  groupId: string;
  groupName: string;
  groupNameOriginal: string;
  groupSlug: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  variantCount: number;
  availableCriteria: Record<string, CriteriaValue[]>;
  /** Synthesized client-side from the slug→valueType heuristic since the listing doesn't carry it. */
  criteriaConfig: CriterionConfig[];
  image: ProductImage;
  /** Server-provided first-variant photo for the card. Null when no variant has images yet. */
  primaryImageUrl: string | null;
}

export interface NormalizedListResponse {
  data: NormalizedListingEntry[];
  pagination: Pagination;
}

export interface NormalizedVariant {
  id: string;
  sku: string;
  name: string;
  stockQty: number;
  isActive: boolean;
  criteria: Record<string, CriteriaValue>;
  images: VariantImage[];
}

export interface NormalizedProductDetail {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category: { id: string; name: string; slug: string };
  criteriaConfig: CriterionConfig[];
  variants: NormalizedVariant[];
  /** Built per-group from the variants so cards/selectors share one source. */
  availableCriteria: Record<string, CriteriaValue[]>;
  image: ProductImage;
}
