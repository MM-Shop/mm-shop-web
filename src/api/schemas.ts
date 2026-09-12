import { z } from 'zod';

// Raw JSONB criteria value as the server returns it (shape varies per valueType).
export const rawCriteriaValueSchema = z.record(z.string(), z.unknown());

export const valueTypeSchema = z.enum(['string', 'number', 'color', 'boolean']);

export const listingCriterionConfigSchema = z.object({
  slug: z.string(),
  name: z.string(),
  valueType: valueTypeSchema,
  valueConfig: z.unknown(),
});

// Lazy nullable-children category tree.
export interface CategoryNodeShape {
  id: string;
  parentId: string | null;
  name: string;
  slug: string;
  sortOrder: number;
  imageUrl: string | null;
  productCount?: number;
  children: CategoryNodeShape[];
}

export const categoryNodeSchema: z.ZodType<CategoryNodeShape> = z.lazy(() =>
  z.object({
    id: z.string(),
    parentId: z.string().nullable(),
    name: z.string(),
    slug: z.string(),
    sortOrder: z.number(),
    imageUrl: z.string().nullable(),
    productCount: z.number().optional(),
    children: z.array(categoryNodeSchema),
  }),
);

export const paginationSchema = z.object({
  page: z.number(),
  perPage: z.number(),
  total: z.number(),
  totalPages: z.number(),
});

// Listing entry. The server does NOT currently return criteriaConfig or createdAt
// per entry — both are client-derived (criteriaConfig via heuristic, createdAt unavailable).
export const listingEntrySchema = z.object({
  groupId: z.string(),
  groupName: z.string(),
  groupNameOriginal: z.string(),
  groupSlug: z.string(),
  categoryId: z.string(),
  categoryName: z.string(),
  categorySlug: z.string(),
  variantCount: z.number(),
  // Tolerate null per-criterion lists (e.g. groups with criteria assigned but no
  // variants yet) — coerce to [] so downstream code can treat as a real array.
  availableCriteria: z.record(
    z.string(),
    z
      .array(rawCriteriaValueSchema)
      .nullable()
      .transform((v) => v ?? []),
  ),
  primaryImageUrl: z.string().nullable().optional(),
});

export const productListResponseSchema = z.object({
  data: z.array(listingEntrySchema),
  pagination: paginationSchema,
});

// Per-variant image rows are returned snake_case from the API's jsonb_build_object.
export const variantImageSchema = z.object({
  id: z.string(),
  url: z.string(),
  sort_order: z.number(),
});

export const variantSchema = z.object({
  id: z.string(),
  sku: z.string(),
  name: z.string(),
  stockQty: z.number(),
  isActive: z.boolean(),
  criteria: z.record(z.string(), rawCriteriaValueSchema),
  images: z.array(variantImageSchema).default([]),
});

export const productGroupDetailResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable(),
  category: z.object({
    id: z.string(),
    name: z.string(),
    slug: z.string(),
  }),
  criteriaConfig: z.array(listingCriterionConfigSchema),
  variants: z.array(variantSchema),
});

// Footer contact details. The endpoint already filters to the visible,
// non-empty rows, so whatever arrives here is meant to be rendered.
export const contactKindSchema = z.enum(['phone', 'email', 'instagram', 'facebook']);

export const contactSchema = z.object({
  kind: contactKindSchema,
  value: z.string(),
});

// Home page presentation. One banner image for every screen size — null until
// an admin uploads one.
export const homeSettingsSchema = z.object({
  heroImageUrl: z.string().nullable(),
});
