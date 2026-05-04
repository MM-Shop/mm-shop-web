import { Link } from 'react-router-dom';
import { useGetProductsQuery } from '@/store/api/catalogApi';
import { useDerivedCategories } from '@/hooks/useDerivedCategories';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Icon } from '@/components/ui/Icon';
import { ProductImage } from '@/components/ui/ProductImage';
import { Skeleton } from '@/components/ui/Skeleton';
import { ErrorBlock } from '@/components/ui/ErrorBlock';
import { ProductGroupCard } from '@/components/catalog/ProductGroupCard';
import { hashGlyph } from '@/utils/productImage';
import { formatPriceRange } from '@/utils/format';

export default function HomePage() {
  const { data, isLoading, error, refetch } = useGetProductsQuery({ perPage: 200 });
  const categories = useDerivedCategories(data?.data);

  // TODO(api): use createdAt once exposed. For now use the first 6 entries
  // (server returns alphabetical, so this is "first six by name").
  const recent = (data?.data ?? []).slice(0, 6);
  const featured = data?.data[0];

  return (
    <>
      <section className="hero-bg">
        <div className="max-w-[1280px] mx-auto px-6 py-20 md:py-28 grid md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-7">
            <div className="inline-flex items-center gap-2 px-3 h-7 rounded-full border border-cream-300 text-xs text-ink-600 mb-6 bg-cream-50/60">
              <Icon name="leaf" size={12} /> New collection — Daylight Pacifiers
            </div>
            <h1 className="font-display text-5xl md:text-7xl leading-[1.02] tracking-tight text-balance mb-6">
              Quiet objects, made for the long stretch.
            </h1>
            <p className="text-lg text-ink-600 max-w-xl text-pretty mb-8">
              Pacifiers, bottles, and the small things that get little hands through the day.
              Considered design, gentle materials, sized to grow.
            </p>
            <div className="flex items-center gap-3 flex-wrap">
              <ButtonLink to="/catalog" variant="accent" size="lg">
                Shop the catalog <Icon name="chevron-right" size={16} />
              </ButtonLink>
              <ButtonLink to="/catalog/pacifiers" variant="outline" size="lg">
                Pacifiers
              </ButtonLink>
            </div>
            <div className="flex items-center gap-8 mt-12 text-sm text-ink-500 flex-wrap">
              <span className="flex items-center gap-2">
                <Icon name="shield" size={16} /> CPSIA tested
              </span>
              <span className="flex items-center gap-2">
                <Icon name="leaf" size={16} /> Plant-derived inks
              </span>
              <span className="flex items-center gap-2">
                <Icon name="truck" size={16} /> Free over $40
              </span>
            </div>
          </div>
          <div className="md:col-span-5">
            <div className="relative aspect-[4/5] rounded-3xl overflow-hidden shadow-card">
              <ProductImage
                image={featured?.image ?? { hue: 18, sat: 60, glyph: 'pacifier' }}
                className="absolute inset-0"
                size={420}
              />
              {featured && (
                <div className="absolute bottom-5 left-5 right-5 bg-cream-50/95 backdrop-blur rounded-xl p-4 flex items-center gap-4">
                  <div className="h-14 w-14 rounded-lg shrink-0 overflow-hidden">
                    <ProductImage image={featured.image} className="h-full w-full" size={56} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-display text-lg leading-tight truncate">
                      {featured.groupName}
                    </div>
                    <div className="text-xs text-ink-500">
                      From {formatPriceRange(featured.priceRange).split(' – ')[0]} ·{' '}
                      {featured.variantCount}{' '}
                      {featured.variantCount === 1 ? 'variant' : 'variants'}
                    </div>
                  </div>
                  <Link
                    to={`/product/${featured.groupSlug}`}
                    className="h-8 px-3 inline-flex items-center rounded-lg text-xs font-medium text-cream-50"
                    style={{ background: 'var(--accent)' }}
                  >
                    Shop
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-6 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="text-xs uppercase tracking-wider text-ink-500 mb-2">Browse</div>
            <h2 className="font-display text-4xl">Six aisles, no clutter.</h2>
          </div>
          <Link
            to="/catalog"
            className="text-sm text-ink-700 hover:text-ink-900 hidden md:flex items-center gap-1 transition"
          >
            View all <Icon name="chevron-right" size={14} />
          </Link>
        </div>
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i}>
                <Skeleton className="aspect-square rounded-2xl mb-2" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {categories.slice(0, 6).map((cat) => {
              const img = hashGlyph(cat.slug, cat.slug);
              return (
                <Link
                  key={cat.id}
                  to={`/catalog/${cat.slug}`}
                  className="group focus-visible:outline-2 focus-visible:outline-offset-2 rounded-2xl"
                >
                  <div className="aspect-square rounded-2xl overflow-hidden mb-2 relative">
                    <ProductImage
                      image={img}
                      className="absolute inset-0 group-hover:scale-105 transition duration-500"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="font-medium text-sm text-ink-900">{cat.name}</div>
                    <div className="text-xs text-ink-500">{cat.count}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <section className="max-w-[1280px] mx-auto px-6 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="text-xs uppercase tracking-wider text-ink-500 mb-2">Newly added</div>
            <h2 className="font-display text-4xl">Recent arrivals.</h2>
          </div>
          <Link
            to="/catalog"
            className="text-sm text-ink-700 hover:text-ink-900 hidden md:flex items-center gap-1 transition"
          >
            See everything <Icon name="chevron-right" size={14} />
          </Link>
        </div>
        {error ? (
          <ErrorBlock onRetry={() => void refetch()} />
        ) : isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-cream-200 overflow-hidden">
                <Skeleton className="aspect-[5/4] rounded-none" />
                <div className="p-5 flex flex-col gap-2">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : recent.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recent.map((g) => (
              <ProductGroupCard key={g.groupId} group={g} />
            ))}
          </div>
        ) : (
          <div className="text-sm text-ink-500">No products yet.</div>
        )}
      </section>

      <section className="max-w-[1280px] mx-auto px-6 py-16">
        <div className="bg-cream-100/60 rounded-3xl p-12 md:p-20 text-center">
          <p className="font-display text-3xl md:text-5xl leading-tight text-balance max-w-3xl mx-auto">
            “The pacifier I keep buying twice — one for the bag, one for the crib.”
          </p>
          <div className="mt-6 text-sm text-ink-500">— Lina P., parent of two</div>
        </div>
      </section>
    </>
  );
}
