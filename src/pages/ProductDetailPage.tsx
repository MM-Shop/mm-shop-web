import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { NormalizedProductDetail } from '@/api/types';
import { useGetProductBySlugQuery } from '@/store/api/catalogApi';
import { useVariantSelection } from '@/hooks/useVariantSelection';
import { Badge } from '@/components/ui/Badge';
import { ErrorBlock } from '@/components/ui/ErrorBlock';
import { ProductImage } from '@/components/ui/ProductImage';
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

  const { data: group, isLoading, error, refetch } = useGetProductBySlugQuery(slug ?? '', {
    skip: !slug,
  });

  if (isLoading) return <ProductDetailSkeleton />;

  if (error) {
    const status = 'status' in error ? error.status : undefined;
    if (status === 404) return <NotFoundPage />;
    return (
      <ProductDetailError onRetry={() => void refetch()} />
    );
  }

  if (!group) return <NotFoundPage />;
  if (group.variants.length === 0) return <NotFoundPage />;

  return <ProductDetailView group={group} />;
}

function ProductDetailError({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation('product');
  return (
    <div className="max-w-[1280px] mx-auto px-3 py-4 sm:px-6 sm:pt-2.5 sm:pb-5">
      <ErrorBlock title={t('errors.load')} message={t('errors.message')} onRetry={onRetry} />
    </div>
  );
}

interface ProductDetailViewProps {
  group: NormalizedProductDetail;
}

function ProductDetailView({ group }: ProductDetailViewProps) {
  const { t } = useTranslation('product');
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
    { label: t('breadcrumb.home'), to: '/' },
    { label: group.category.name, to: `/catalog/${group.category.slug}` },
    { label: group.name },
  ];

  return (
    <div className="max-w-[1280px] mx-auto px-3 py-4 sm:px-6 sm:pt-2.5 sm:pb-5">
      <Breadcrumb items={breadcrumb} />

      <div className="grid grid-cols-12 gap-y-12 md:gap-12">
        <div className="col-span-12 md:col-span-7">
          <div className="w-3/4 mx-auto">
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
                      (activeIdx === i ? 'border-clay-500' : 'border-transparent hover:border-cream-300')
                    }
                    aria-label={`Show image ${i + 1} of ${variantImages.length}`}
                  >
                    <ProductImage url={img.url} alt="" className="h-full w-full" size={120} />
                  </button>
                ))
              : (
                  <div className="aspect-square rounded-xl overflow-hidden border-2 border-clay-500">
                    <ProductImage
                      image={group.image}
                      className="h-full w-full"
                      size={120}
                    />
                  </div>
                )}
            </div>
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
              <p className="text-ink-600 text-pretty mb-6 whitespace-pre-line">
                {group.description.trim()}
              </p>
            )}

            <div className="mb-8">
              {matchedVariant ? (
                <StockBadge qty={matchedVariant.stockQty} />
              ) : (
                <span className="text-sm text-ink-500">{t('pickCombination')}</span>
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
                  cfg.slug,
                  allValues,
                );
                const sel = selection[cfg.slug];
                return (
                  <div key={cfg.slug}>
                    <div className="flex items-baseline justify-between mb-2.5">
                      <label className="text-sm font-medium text-ink-650">{cfg.name}</label>
                      {sel && (
                        <span className="text-sm text-ink-500">{selectionSummary(sel, t('criteria.yes'), t('criteria.no'))}</span>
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

          </div>
        </div>
      </div>

      <section className="mt-20">
        <h2 className="font-display text-2xl mb-6">{t('allVariants')}</h2>
        <VariantTable variants={group.variants} criteriaConfig={group.criteriaConfig} />
      </section>
    </div>
  );
}
