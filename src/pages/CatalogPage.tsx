import { useEffect, useMemo, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useGetProductsQuery, type SortKey } from '@/store/api/catalogApi';
import { useCatalogParams } from '@/hooks/useCatalogParams';
import { useDerivedCategories } from '@/hooks/useDerivedCategories';
import { Breadcrumb } from '@/components/layout/Breadcrumb';
import { CatalogGridSkeleton } from '@/components/catalog/CatalogGridSkeleton';
import { CategorySidebar } from '@/components/catalog/CategorySidebar';
import { Pagination } from '@/components/catalog/Pagination';
import { ProductGroupCard } from '@/components/catalog/ProductGroupCard';
import { ErrorBlock } from '@/components/ui/ErrorBlock';
import { Icon } from '@/components/ui/Icon';
import { SearchInput } from '@/components/ui/SearchInput';
import { Select } from '@/components/ui/Select';
import { cn } from '@/utils/classNames';
import type { NormalizedListingEntry } from '@/api/types';

const PAGE_SIZE = 9;

// The site header is sticky (h-16), so park the list top just below it.
const SCROLL_OFFSET = 80;

function sortEntries(list: NormalizedListingEntry[], sort: SortKey): NormalizedListingEntry[] {
  const arr = [...list];
  switch (sort) {
    case 'name':
      arr.sort((a, b) => a.groupName.localeCompare(b.groupName));
      break;
    case 'newest':
      // TODO(api): use createdAt once the API exposes it. Until then, keep API order
      // (which currently amounts to alphabetical at the server). Stable.
      break;
  }
  return arr;
}

export default function CatalogPage() {
  const { t } = useTranslation('catalog');
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const {
    params: { sort, page, search },
    setSort,
    setPage,
    setSearch,
  } = useCatalogParams();
  const resultsRef = useRef<HTMLDivElement>(null);

  const { data, isLoading, isFetching, error, refetch } = useGetProductsQuery({ perPage: 200 });

  const categories = useDerivedCategories(data?.data);
  const totalCount = data?.data.length ?? 0;
  const activeCategory = categories.find((c) => c.slug === categorySlug);

  const filteredSorted = useMemo(() => {
    if (!data) return [];
    let filtered = categorySlug
      ? data.data.filter((g) => g.categorySlug === categorySlug)
      : data.data;
    const term = search.trim().toLowerCase();
    if (term) {
      filtered = filtered.filter(
        (g) =>
          g.groupName.toLowerCase().includes(term) ||
          g.groupNameOriginal.toLowerCase().includes(term),
      );
    }
    return sortEntries(filtered, sort);
  }, [data, categorySlug, sort, search]);

  const totalPages = Math.max(1, Math.ceil(filteredSorted.length / PAGE_SIZE));
  const clampedPage = Math.min(page, totalPages);
  const pageItems = filteredSorted.slice((clampedPage - 1) * PAGE_SIZE, clampedPage * PAGE_SIZE);

  // If the URL says page=N but a sort/filter change shrank the list, reset to a valid page.
  useEffect(() => {
    if (clampedPage !== page) setPage(clampedPage);
  }, [clampedPage, page, setPage]);

  // Paging keeps the scroll position, which lands the user mid-list (or past the
  // end of a shorter page). Bring the top of the results back into view.
  function handlePageChange(next: number) {
    setPage(next);
    const el = resultsRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - SCROLL_OFFSET;
    window.scrollTo({
      top: Math.max(0, top),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    });
  }

  const breadcrumbItems = [
    { label: t('breadcrumb.home'), to: '/' },
    { label: t('breadcrumb.catalog'), to: '/catalog' },
    ...(activeCategory ? [{ label: activeCategory.name }] : []),
  ];

  return (
    <div className="max-w-[1280px] mx-auto px-3 py-4 sm:px-6 sm:pt-2.5 sm:pb-5">
      <Breadcrumb items={breadcrumbItems} />

      <div className="flex items-end justify-between mb-4 flex-wrap gap-4">
        <div>
          <h1 className="font-display text-4xl mb-2">
            {activeCategory ? activeCategory.name : t('title.all')}
          </h1>
          <div className="text-sm text-ink-500">
            {filteredSorted.length} {filteredSorted.length === 1 ? t('count.product') : t('count.products')}
            {search.trim() && (
              <>
                {' '}{t('count.for')} <span className="text-ink-700">"{search.trim()}"</span>
              </>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="w-64">
            <SearchInput
              value={search}
              onChange={setSearch}
            />
          </div>
          <span className="text-xs text-ink-500 whitespace-nowrap">{t('sort.label')}</span>
          <div className="w-44">
            <Select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              aria-label={t('sort.label')}
            >
              <option value="name">{t('sort.name')}</option>
              <option value="newest">{t('sort.newest')}</option>
            </Select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-y-8 md:gap-8">
        <aside className="col-span-12 md:col-span-3">
          <div className="sticky top-20">
            <CategorySidebar
              categories={categories}
              totalCount={totalCount}
              activeSlug={categorySlug}
            />
          </div>
        </aside>
        <div className="col-span-12 md:col-span-9" ref={resultsRef}>
          {error ? (
            <ErrorBlock
              title={t('errors.load')}
              message={t('errors.message')}
              onRetry={() => void refetch()}
            />
          ) : isLoading ? (
            <CatalogGridSkeleton count={PAGE_SIZE} />
          ) : pageItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-cream-300 p-16 text-center">
              <Icon name="package" size={32} className="mx-auto text-ink-400 mb-3" />
              <div className="font-display text-2xl mb-1">
                {search.trim() ? t('empty.noMatchesTitle') : t('empty.nothingTitle')}
              </div>
              <div className="text-sm text-ink-500">
                {search.trim()
                  ? t('empty.noMatchesMessage', { term: search.trim() })
                  : t('empty.nothingMessage')}
              </div>
            </div>
          ) : (
            <>
              <div
                className={cn(
                  'grid grid-cols-2 xl:grid-cols-3 gap-6 transition-opacity',
                  isFetching && !isLoading && 'opacity-60',
                )}
              >
                {pageItems.map((g) => (
                  <ProductGroupCard key={g.groupId} group={g} />
                ))}
              </div>
              <Pagination
                page={clampedPage}
                totalPages={totalPages}
                onChange={handlePageChange}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
