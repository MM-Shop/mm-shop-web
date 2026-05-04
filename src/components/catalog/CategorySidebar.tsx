import { useNavigate } from 'react-router-dom';
import type { DerivedCategory } from '@/hooks/useDerivedCategories';
import { cn } from '@/utils/classNames';

export interface CategorySidebarProps {
  categories: DerivedCategory[];
  totalCount: number;
  activeSlug?: string;
}

export function CategorySidebar({ categories, totalCount, activeSlug }: CategorySidebarProps) {
  const navigate = useNavigate();

  return (
    <div>
      <h3 className="text-xs uppercase tracking-wider text-ink-500 mb-3">Category</h3>
      <ul className="flex flex-col gap-0.5">
        <li>
          <button
            type="button"
            onClick={() => navigate('/catalog')}
            className={cn(
              'w-full flex items-center justify-between h-9 px-3 rounded-lg text-sm transition whitespace-nowrap',
              !activeSlug ? 'bg-ink-900 text-cream-50' : 'text-ink-700 hover:bg-cream-100',
            )}
          >
            <span>All products</span>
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
                  active ? 'bg-ink-900 text-cream-50' : 'text-ink-700 hover:bg-cream-100',
                )}
              >
                <span>{c.name}</span>
                <span className="text-xs opacity-70">{c.count}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-8">
        <h3 className="text-xs uppercase tracking-wider text-ink-500 mb-3">Price range</h3>
        <div className="text-sm text-ink-600">From $9 to $44</div>
        <div className="mt-3 h-1.5 bg-cream-200 rounded-full relative">
          <div
            className="absolute h-1.5 rounded-full"
            style={{ left: '10%', right: '10%', background: 'var(--accent)' }}
          />
          <div
            className="absolute h-3 w-3 rounded-full -top-[3px]"
            style={{ left: 'calc(10% - 6px)', background: 'var(--accent)' }}
          />
          <div
            className="absolute h-3 w-3 rounded-full -top-[3px]"
            style={{ right: 'calc(10% - 6px)', background: 'var(--accent)' }}
          />
        </div>
      </div>
    </div>
  );
}
