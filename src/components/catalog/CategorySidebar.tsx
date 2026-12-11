import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { DerivedCategory } from '@/hooks/useDerivedCategories';
import { cn } from '@/utils/classNames';

export interface CategorySidebarProps {
  categories: DerivedCategory[];
  totalCount: number;
  activeSlug?: string;
}

export function CategorySidebar({ categories, totalCount, activeSlug }: CategorySidebarProps) {
  const navigate = useNavigate();
  const { t } = useTranslation('catalog');

  return (
    <div>
      <h3 className="text-xs uppercase tracking-wider text-ink-500 mb-3">{t('sidebar.category')}</h3>
      <ul className="flex flex-col gap-0.5">
        <li>
          <button
            type="button"
            onClick={() => navigate('/catalog')}
            className={cn(
              'w-full flex items-center justify-between h-9 px-3 rounded-lg text-sm transition whitespace-nowrap',
              !activeSlug ? 'bg-clay-500 text-cream-50' : 'text-ink-700 hover:bg-cream-100',
            )}
          >
            <span>{t('sidebar.allProducts')}</span>
            <span className="text-xs opacity-70">{totalCount}</span>
          </button>
        </li>
        {categories.map((c) => {
          const active = activeSlug === c.slug;
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => navigate(`/catalog/${c.slug}`)}
                className={cn(
                  'w-full flex items-center justify-between h-9 px-3 rounded-lg text-sm transition whitespace-nowrap',
                  active ? 'bg-clay-500 text-cream-50' : 'text-ink-700 hover:bg-cream-100',
                )}
              >
                <span>{c.name}</span>
                <span className="text-xs opacity-70">{c.count}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
