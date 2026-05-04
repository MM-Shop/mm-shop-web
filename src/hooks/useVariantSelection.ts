import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { CriteriaValue, NormalizedProductDetail } from '@/api/types';
import {
  criteriaValuesEqual,
  findMatchingVariant,
  type Selection,
} from '@/utils/variantResolver';

function encodeCriteriaValue(cv: CriteriaValue): string {
  switch (cv.valueType) {
    case 'color':
      return cv.label;
    case 'boolean':
      return String(cv.value);
    case 'number':
      return String(cv.value);
    case 'string':
      return cv.value;
  }
}

function matchesParam(cv: CriteriaValue, param: string): boolean {
  switch (cv.valueType) {
    case 'color':
      return (
        cv.hex.toLowerCase() === param.toLowerCase() ||
        cv.label.toLowerCase() === param.toLowerCase()
      );
    case 'boolean':
      return String(cv.value) === param;
    case 'number':
      return String(cv.value) === param;
    case 'string':
      return cv.value.toLowerCase() === param.toLowerCase();
  }
}

function hydrateFromUrl(group: NormalizedProductDetail, search: URLSearchParams): Selection {
  const sel: Selection = {};
  for (const cfg of group.criteriaConfig) {
    const candidates = group.availableCriteria[cfg.slug] ?? [];
    const param = search.get(cfg.slug);
    let chosen: CriteriaValue | undefined;
    if (param) chosen = candidates.find((v) => matchesParam(v, param));
    if (!chosen) chosen = group.variants[0]?.criteria[cfg.slug];
    if (chosen) sel[cfg.slug] = chosen;
  }
  return sel;
}

export interface UseVariantSelectionResult {
  selection: Selection;
  setCriterion: (slug: string, value: CriteriaValue) => void;
  matchedVariant: ReturnType<typeof findMatchingVariant>;
}

export function useVariantSelection(group: NormalizedProductDetail): UseVariantSelectionResult {
  const [searchParams, setSearchParams] = useSearchParams();

  const initial = useMemo(
    () => hydrateFromUrl(group, searchParams),
    // Only re-hydrate when the group identity changes (slug). URL updates are written
    // after the user picks a value; we don't want to clobber state on every URL change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [group.slug],
  );

  const [selection, setSelection] = useState<Selection>(initial);

  // Re-hydrate when the slug changes (navigating between products)
  useEffect(() => {
    setSelection(initial);
  }, [initial]);

  // Push selection into URL, replacing history so the back button doesn't
  // accumulate every swatch click.
  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    let changed = false;
    for (const [slug, cv] of Object.entries(selection)) {
      const encoded = encodeCriteriaValue(cv);
      if (next.get(slug) !== encoded) {
        next.set(slug, encoded);
        changed = true;
      }
    }
    if (changed) setSearchParams(next, { replace: true });
    // We deliberately omit searchParams from deps to avoid loops; selection is the trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selection]);

  function setCriterion(slug: string, value: CriteriaValue) {
    setSelection((prev) => {
      const next: Selection = { ...prev, [slug]: value };

      // 1) Direct match — accept
      if (findMatchingVariant(group.variants, next)) return next;

      // 2) Find any active variant carrying this value for this slug; rebuild
      //    full selection from its criteria so the user isn't left in a dead end.
      const candidate = group.variants.find((v) => {
        const have = v.criteria[slug];
        return v.isActive && have ? criteriaValuesEqual(have, value) : false;
      });
      if (candidate) {
        const reset: Selection = {};
        for (const cfg of group.criteriaConfig) {
          const cv = candidate.criteria[cfg.slug];
          if (cv) reset[cfg.slug] = cv;
        }
        return reset;
      }

      // 3) No matching variant at all — accept partial selection
      return next;
    });
  }

  const matchedVariant = useMemo(
    () => findMatchingVariant(group.variants, selection),
    [group.variants, selection],
  );

  return { selection, setCriterion, matchedVariant };
}
