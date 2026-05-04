import type { CriteriaValue } from '@/api/types';

export interface CriteriaPreviewProps {
  availableCriteria: Record<string, CriteriaValue[]>;
  max?: number;
}

function chipText(cv: CriteriaValue): string {
  switch (cv.valueType) {
    case 'number':
      return `${cv.value}${cv.unit ? cv.unit : ''}`;
    case 'boolean':
      return cv.value ? 'Yes' : 'No';
    case 'string':
    case 'color':
      return cv.valueType === 'color' ? cv.label : cv.value;
  }
}

export function CriteriaPreview({ availableCriteria, max = 5 }: CriteriaPreviewProps) {
  const slugs = Object.keys(availableCriteria);
  if (slugs.length === 0) return null;

  const colorSlug = slugs.find((s) => availableCriteria[s][0]?.valueType === 'color');
  const otherSlug = slugs.find((s) => s !== colorSlug);

  return (
    <div className="flex flex-col gap-2">
      {colorSlug && availableCriteria[colorSlug].length > 0 && (
        <div className="flex items-center gap-1.5">
          {availableCriteria[colorSlug].slice(0, max).map((cv, i) =>
            cv.valueType === 'color' ? (
              <span
                key={i}
                className="rounded-full ring-1 ring-ink-900/10 inline-block"
                style={{ background: cv.hex, width: 16, height: 16 }}
                title={cv.label}
              />
            ) : null,
          )}
          {availableCriteria[colorSlug].length > max && (
            <span className="text-xs text-ink-500">+{availableCriteria[colorSlug].length - max}</span>
          )}
        </div>
      )}
      {otherSlug && availableCriteria[otherSlug].length > 0 && (
        <div className="flex items-center gap-1 flex-wrap">
          {availableCriteria[otherSlug].slice(0, max).map((cv, i) => (
            <span
              key={i}
              className="text-[11px] px-1.5 h-5 inline-flex items-center rounded border border-cream-300 text-ink-600 bg-cream-50"
            >
              {chipText(cv)}
            </span>
          ))}
          {availableCriteria[otherSlug].length > max && (
            <span className="text-xs text-ink-500">+{availableCriteria[otherSlug].length - max}</span>
          )}
        </div>
      )}
    </div>
  );
}
