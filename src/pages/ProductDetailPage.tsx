import { useState } from 'react';
import { useParams } from 'react-router-dom';
import type { NormalizedProductDetail } from '@/api/types';
import { useGetProductBySlugQuery } from '@/store/api/catalogApi';
import { useVariantSelection } from '@/hooks/useVariantSelection';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ErrorBlock } from '@/components/ui/ErrorBlock';
import { Icon } from '@/components/ui/Icon';
import { ProductImage } from '@/components/ui/ProductImage';
import { useToast } from '@/components/ui/Toast';
import { Breadcrumb } from '@/components/layout/Breadcrumb';
import {
  CriterionSelector,
  selectionSummary,
} from '@/components/product/CriterionSelector';
import { ProductDetailSkeleton } from '@/components/product/ProductDetailSkeleton';
import { StockBadge } from '@/components/product/StockBadge';
import { VariantTable } from '@/components/product/VariantTable';
import { getAvailableValuesForCriterion } from '@/utils/variantResolver';
import NotFoundPage from './NotFoundPage';

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const toast = useToast();

  const { data: group, isLoading, error, refetch } = useGetProductBySlugQuery(slug ?? '', {
    skip: !slug,
  });

  if (isLoading) return <ProductDetailSkeleton />;

  if (error) {
    const status = 'status' in error ? error.status : undefined;
    if (status === 404) return <NotFoundPage />;
    return (
      <div className="max-w-[1280px] mx-auto px-6 py-10">
        <ErrorBlock
          title="We couldn’t load this product"
          message="Check your connection or try again."
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  if (!group) return <NotFoundPage />;
  // A group with no variants has nothing to display or buy.
  if (group.variants.length === 0) return <NotFoundPage />;

  return <ProductDetailView group={group} onAddToCart={(msg) => toast(msg)} />;
}

interface ProductDetailViewProps {
  group: NormalizedProductDetail;
  onAddToCart: (msg: string) => void;
}

function ProductDetailView({ group, onAddToCart }: ProductDetailViewProps) {
  const { selection, setCriterion, matchedVariant } = useVariantSelection(group);

  const variantImages = matchedVariant?.images ?? [];
  // Reset the active thumb in-render when the variant changes (React's "reset on prop change"
  // pattern), so we never point past the new variant's gallery.
  const [activeIdx, setActiveIdx] = useState(0);
  const [activeVariantId, setActiveVariantId] = useState(matchedVariant?.id);
  if (matchedVariant?.id !== activeVariantId) {
    setActiveVariantId(matchedVariant?.id);
    setActiveIdx(0);
  }
  const activeImage = variantImages[activeIdx] ?? variantImages[0];

  const breadcrumb = [
    { label: 'Home', to: '/' },
    { label: group.category.name, to: `/catalog/${group.category.slug}` },
    { label: group.name },
  ];

  const cantBuy = !matchedVariant || matchedVariant.stockQty <= 0;
  const ctaLabel = !matchedVariant
    ? 'Unavailable'
    : matchedVariant.stockQty <= 0
      ? 'Out of stock'
      : 'Add to cart';

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-10">
      <Breadcrumb items={breadcrumb} />

      <div className="grid grid-cols-12 gap-12">
        <div className="col-span-12 md:col-span-7">
          <div className="aspect-[5/4] rounded-3xl overflow-hidden">
            <ProductImage
              url={activeImage?.url}
              alt={group.name}
              image={group.image}
              className="h-full w-full"
              size={520}
            />
          </div>
          <div className="mt-3 grid grid-cols-4 gap-3">
            {variantImages.length > 0
              ? variantImages.map((img, i) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveIdx(i)}
                    className={
                      'aspect-square rounded-xl overflow-hidden border-2 transition ' +
                      (activeIdx === i ? 'border-ink-900' : 'border-transparent hover:border-cream-300')
                    }
                    aria-label={`Show image ${i + 1} of ${variantImages.length}`}
                  >
                    <ProductImage url={img.url} alt="" className="h-full w-full" size={120} />
                  </button>
                ))
              : [0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={
                      'aspect-square rounded-xl overflow-hidden border-2 ' +
                      (i === 0 ? 'border-ink-900' : 'border-transparent')
                    }
                  >
                    <ProductImage
                      image={{ ...group.image, hue: (group.image.hue + i * 12) % 360 }}
                      className="h-full w-full"
                      size={120}
                    />
                  </div>
                ))}
          </div>
        </div>

        <div className="col-span-12 md:col-span-5">
          <div className="md:sticky md:top-24">
            <Badge tone="neutral" className="mb-3">
              {group.category.name}
            </Badge>
            <h1 className="font-display text-3xl md:text-4xl leading-[1.05] mb-3 text-balance">
              {group.name}
            </h1>
            {group.description && (
              <p className="text-ink-600 text-pretty mb-6">{group.description}</p>
            )}

            <div className="mb-8">
              {matchedVariant ? (
                <StockBadge qty={matchedVariant.stockQty} />
              ) : (
                <span className="text-sm text-ink-500">Pick a combination</span>
              )}
              {matchedVariant && (
                <span className="ml-3 text-xs text-ink-400 font-mono">{matchedVariant.sku}</span>
              )}
            </div>

            <div className="flex flex-col gap-6 mb-8">
              {group.criteriaConfig.map((cfg) => {
                const allValues = group.availableCriteria[cfg.slug] ?? [];
                const available = getAvailableValuesForCriterion(
                  group.variants,
                  selection,
                  cfg.slug,
                  allValues,
                );
                const sel = selection[cfg.slug];
                return (
                  <div key={cfg.slug}>
                    <div className="flex items-baseline justify-between mb-2.5">
                      <label className="text-sm font-medium text-ink-900">{cfg.name}</label>
                      {sel && (
                        <span className="text-sm text-ink-500">{selectionSummary(sel)}</span>
                      )}
                    </div>
                    <CriterionSelector
                      config={cfg}
                      selected={sel}
                      available={available}
                      onSelect={(v) => setCriterion(cfg.slug, v)}
                    />
                  </div>
                );
              })}
            </div>

            <div className="flex gap-2 mb-6">
              <Button
                variant="accent"
                size="lg"
                className="flex-1"
                disabled={cantBuy}
                onClick={() => {
                  // eslint-disable-next-line no-console
                  console.log('Add to cart:', matchedVariant);
                  onAddToCart(
                    `Added ${group.name}${matchedVariant ? ` · ${matchedVariant.sku}` : ''} to cart`,
                  );
                }}
              >
                <Icon name="cart" size={16} />
                {ctaLabel}
              </Button>
              <Button variant="outline" size="lg" className="px-4" aria-label="Save for later">
                <Icon name="spark" size={16} />
              </Button>
            </div>

            <div className="border-t border-cream-200 pt-6 flex flex-col gap-3 text-sm text-ink-600">
              <div className="flex items-center gap-3">
                <Icon name="truck" size={16} className="text-ink-400" /> Free shipping over $40 ·
                2–4 day delivery
              </div>
              <div className="flex items-center gap-3">
                <Icon name="shield" size={16} className="text-ink-400" /> CPSIA tested · BPA +
                phthalate free
              </div>
              <div className="flex items-center gap-3">
                <Icon name="leaf" size={16} className="text-ink-400" /> Returns within 30 days, on
                us
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="mt-20">
        <h2 className="font-display text-2xl mb-6">All variants</h2>
        <VariantTable variants={group.variants} criteriaConfig={group.criteriaConfig} />
      </section>
    </div>
  );
}
