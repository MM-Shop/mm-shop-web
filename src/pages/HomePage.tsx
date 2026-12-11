import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useGetHomeProductsQuery } from '@/store/api/catalogApi';
import { useGetCategoriesQuery } from '@/store/api/categoriesApi';
import { useGetHomeSettingsQuery } from '@/store/api/homeSettingsApi';
import { ProductGroupCard } from '@/components/catalog/ProductGroupCard';
import { ErrorBlock } from '@/components/ui/ErrorBlock';
import { Icon } from '@/components/ui/Icon';
import { resolveImageUrl } from '@/utils/imageUrl';

export default function HomePage() {
  const { t } = useTranslation('home');
  const productsQ = useGetHomeProductsQuery();
  const categoriesQ = useGetCategoriesQuery();
  const homeQ = useGetHomeSettingsQuery();

  const products = productsQ.data?.data ?? [];
  const categories = [...(categoriesQ.data ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);
  const heroImageUrl = homeQ.data?.heroImageUrl ?? null;
  const hidePopular = !productsQ.isLoading && !productsQ.error && products.length === 0;

  return (
    <div className="max-w-[1280px] mx-auto px-3 py-4 sm:px-6 sm:pt-2.5 sm:pb-5 flex flex-col gap-8 sm:gap-16">
      {/* One banner for every screen size, managed from the back office. A
          skeleton holds its place while settings and the image load; the
          section is dropped entirely when no image is set. */}
      {homeQ.isLoading ? (
        <section className="-mb-3 sm:-mb-8">
          <div className={HERO_SKELETON} />
        </section>
      ) : heroImageUrl ? (
        <HeroBanner key={heroImageUrl} src={resolveImageUrl(heroImageUrl)} />
      ) : null}

      {/* Hidden once loaded with nothing to feature; loading and error states
          still render because we don't know yet whether there are items. */}
      {!hidePopular && (
        <section>
          <h2 className="font-display text-3xl md:text-4xl mb-6">{t('popular')}</h2>
          {productsQ.error ? (
            <ErrorBlock
              title={t('errors.popularProducts')}
              message={t('errors.message')}
              onRetry={() => void productsQ.refetch()}
            />
          ) : productsQ.isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="aspect-[5/4] rounded-2xl bg-cream-100 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map((g) => (
                <ProductGroupCard key={g.groupId} group={g} />
              ))}
            </div>
          )}
        </section>
      )}

      <section>
        <h2 className="font-display text-3xl md:text-4xl mb-6">{t('categories')}</h2>
        {categoriesQ.error ? (
          <ErrorBlock
            title={t('errors.categories')}
            message={t('errors.message')}
            onRetry={() => void categoriesQ.refetch()}
          />
        ) : categoriesQ.isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[4/3] rounded-2xl bg-cream-100 animate-pulse" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-cream-300 p-16 text-center">
            <Icon name="layers" size={32} className="mx-auto text-ink-400 mb-3" />
            <div className="font-display text-2xl mb-1">{t('categoryList.noneTitle')}</div>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.map((c) => (
              <Link
                key={c.id}
                to={`/catalog/${c.slug}`}
                className="group block rounded-2xl overflow-hidden bg-cream-50 border border-cream-200 transition hover:shadow-card hover:-translate-y-0.5 duration-200 focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-cream-100">
                  {c.imageUrl ? (
                    <img
                      src={resolveImageUrl(c.imageUrl)}
                      alt={c.name}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition group-hover:scale-105 duration-500"
                    />
                  ) : (
                    <div className="absolute inset-0 grid place-items-center text-ink-300">
                      <Icon name="layers" size={36} />
                    </div>
                  )}
                </div>
                <div className="p-3 flex items-center justify-between gap-2">
                  <h3 className="font-display text-base leading-tight truncate">{c.name}</h3>
                  <Icon name="chevron-right" size={14} className="text-ink-400 group-hover:text-ink-700 transition shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

const HERO_SKELETON =
  'aspect-[3/1] w-full rounded-md min-[600px]:rounded-2xl bg-cream-100 animate-pulse';

/** Shows a pulsing placeholder until the banner image has actually downloaded,
 *  then swaps it in at its natural height. The negative bottom margin pulls the
 *  next section's title closer than the page's default section gap. */
function HeroBanner({ src }: { src: string }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  if (failed) return null;

  return (
    <section className="-mb-3 sm:-mb-8">
      {!loaded && <div className={HERO_SKELETON} />}
      <img
        src={src}
        alt=""
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={loaded ? 'block w-full h-auto rounded-md min-[600px]:rounded-2xl' : 'hidden'}
      />
    </section>
  );
}
