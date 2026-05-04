import { Link } from 'react-router-dom';
import type { NormalizedListingEntry } from '@/api/types';
import { Badge } from '@/components/ui/Badge';
import { ProductImage } from '@/components/ui/ProductImage';
import { formatPriceRange } from '@/utils/format';
import { CriteriaPreview } from './CriteriaPreview';

export interface ProductGroupCardProps {
  group: NormalizedListingEntry;
}

export function ProductGroupCard({ group }: ProductGroupCardProps) {
  return (
    <Link
      to={`/product/${group.groupSlug}`}
      className="group block focus-visible:outline-2 focus-visible:outline-offset-2 rounded-2xl"
    >
      <div className="rounded-2xl bg-cream-50 border border-cream-200 overflow-hidden transition hover:shadow-card hover:-translate-y-0.5 duration-200">
        <div className="relative aspect-[5/4] overflow-hidden">
          <ProductImage
            image={group.image}
            className="absolute inset-0 transition group-hover:scale-105 duration-500"
          />
          <div className="absolute top-3 left-3">
            <Badge tone="neutral" className="bg-cream-50/90 backdrop-blur">
              {group.categoryName}
            </Badge>
          </div>
          {group.variantCount > 1 && (
            <div className="absolute top-3 right-3">
              <Badge tone="neutral" className="bg-cream-50/90 backdrop-blur">
                {group.variantCount} variants
              </Badge>
            </div>
          )}
        </div>
        <div className="p-5">
          <div className="flex items-start justify-between gap-3 mb-1">
            <h3 className="font-display text-xl text-balance leading-tight">{group.groupName}</h3>
          </div>
          <div className="text-sm text-ink-700 mb-3">{formatPriceRange(group.priceRange)}</div>
          <CriteriaPreview availableCriteria={group.availableCriteria} />
        </div>
      </div>
    </Link>
  );
}
