import { hashGlyph } from '@/utils/productImage';
import { criteriaValueKey } from '@/utils/variantResolver';
import type {
  CriteriaValue,
  CriterionConfig,
  NormalizedListResponse,
  NormalizedListingEntry,
  NormalizedProductDetail,
  NormalizedVariant,
  RawListResponse,
  RawListingEntry,
  RawProductDetail,
} from './types';

type ValueType = CriterionConfig['valueType'];

// Detect a CriteriaValue's type from its raw JSONB shape, since the listing endpoint
// doesn't carry per-criterion config. The detail endpoint has real configs and bypasses this.
function detectValueType(raw: Record<string, unknown>): ValueType {
  if (typeof raw.hex === 'string') return 'color';
  if (typeof raw.value === 'boolean') return 'boolean';
  if (typeof raw.value === 'number') return 'number';
  return 'string';
}

function readUnit(valueConfig: unknown): string | undefined {
  if (valueConfig && typeof valueConfig === 'object' && 'unit' in valueConfig) {
    const u = (valueConfig as { unit: unknown }).unit;
    if (typeof u === 'string') return u;
  }
  return undefined;
}

function normalizeCriteriaValue(
  raw: Record<string, unknown> | undefined | null,
  cfg: CriterionConfig,
): CriteriaValue | null {
  if (!raw) return null;
  switch (cfg.valueType) {
    case 'color': {
      const hex = typeof raw.hex === 'string' ? raw.hex : null;
      const label = typeof raw.label === 'string' ? raw.label : (hex ?? '');
      if (!hex) return null;
      return { valueType: 'color', criteriaName: cfg.name, hex, label };
    }
    case 'boolean': {
      if (typeof raw.value !== 'boolean') return null;
      return { valueType: 'boolean', criteriaName: cfg.name, value: raw.value };
    }
    case 'number': {
      const v = raw.value;
      const num = typeof v === 'number' ? v : typeof v === 'string' ? parseFloat(v) : NaN;
      if (Number.isNaN(num)) return null;
      const unit = readUnit(cfg.valueConfig);
      return { valueType: 'number', criteriaName: cfg.name, value: num, unit };
    }
    case 'string':
    default: {
      const value = typeof raw.value === 'string' ? raw.value : null;
      if (value === null) return null;
      return { valueType: 'string', criteriaName: cfg.name, value };
    }
  }
}

function dedupeByKey(values: CriteriaValue[]): CriteriaValue[] {
  const seen = new Map<string, CriteriaValue>();
  for (const v of values) {
    const k = criteriaValueKey(v);
    if (!seen.has(k)) seen.set(k, v);
  }
  return Array.from(seen.values());
}

export function normalizeListingEntry(raw: RawListingEntry): NormalizedListingEntry {
  // Synthesize criteriaConfig from the union of available criteria values, sniffed by shape.
  const synthesizedConfig: CriterionConfig[] = [];
  const availableCriteria: Record<string, CriteriaValue[]> = {};

  for (const [slug, list] of Object.entries(raw.availableCriteria)) {
    if (!Array.isArray(list) || list.length === 0) continue;
    const valueType = detectValueType(list[0] as Record<string, unknown>);
    const cfg: CriterionConfig = { slug, name: slug, valueType, valueConfig: undefined };
    synthesizedConfig.push(cfg);
    const normalized = (list as Record<string, unknown>[])
      .map((rv) => normalizeCriteriaValue(rv, cfg))
      .filter((v): v is CriteriaValue => v !== null);
    availableCriteria[slug] = dedupeByKey(normalized);
  }

  return {
    groupId: raw.groupId,
    groupName: raw.groupName,
    groupNameOriginal: raw.groupNameOriginal,
    groupSlug: raw.groupSlug,
    categoryId: raw.categoryId,
    categoryName: raw.categoryName,
    categorySlug: raw.categorySlug,
    variantCount: raw.variantCount,
    availableCriteria,
    criteriaConfig: synthesizedConfig,
    image: hashGlyph(raw.groupSlug, raw.categorySlug),
    primaryImageUrl: raw.primaryImageUrl ?? null,
  };
}

export function normalizeListResponse(raw: RawListResponse): NormalizedListResponse {
  // Hide groups that have no variants — there is nothing to buy or display.
  const data = raw.data.map(normalizeListingEntry).filter((g) => g.variantCount > 0);
  return { data, pagination: raw.pagination };
}

export function normalizeProductDetail(raw: RawProductDetail): NormalizedProductDetail {
  const cfgBySlug = new Map(raw.criteriaConfig.map((c) => [c.slug, c]));

  const variants: NormalizedVariant[] = raw.variants.map((v) => {
    const criteria: Record<string, CriteriaValue> = {};
    for (const [slug, rawVal] of Object.entries(v.criteria)) {
      const cfg = cfgBySlug.get(slug);
      if (!cfg) continue;
      const cv = normalizeCriteriaValue(rawVal as Record<string, unknown>, cfg);
      if (cv) criteria[slug] = cv;
    }
    return {
      id: v.id,
      sku: v.sku,
      name: v.name,
      stockQty: v.stockQty,
      isActive: v.isActive,
      criteria,
      images: v.images.map((img) => ({
        id: img.id,
        url: img.url,
        sortOrder: img.sort_order,
      })),
    };
  });

  const availableCriteria: Record<string, CriteriaValue[]> = {};
  for (const cfg of raw.criteriaConfig) {
    const collected: CriteriaValue[] = [];
    for (const v of variants) {
      const cv = v.criteria[cfg.slug];
      if (cv) collected.push(cv);
    }
    availableCriteria[cfg.slug] = dedupeByKey(collected);
  }

  return {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    description: raw.description,
    category: raw.category,
    criteriaConfig: raw.criteriaConfig,
    variants,
    availableCriteria,
    image: hashGlyph(raw.slug, raw.category.slug),
  };
}
