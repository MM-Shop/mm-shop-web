import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/utils/classNames';

export interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

export function Pagination({ page, totalPages, onChange }: PaginationProps) {
  const { t } = useTranslation('common');
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-center gap-1 mt-12"
    >
      <button
        type="button"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        aria-label={t('pagination.prev')}
        className="h-9 w-9 grid place-items-center rounded-lg text-ink-700 hover:bg-cream-100 disabled:opacity-30 disabled:cursor-not-allowed"
      >
        <Icon name="chevron-left" size={16} />
      </button>
      {Array.from({ length: totalPages }).map((_, i) => {
        const p = i + 1;
        const active = p === page;
        return (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'h-9 min-w-9 px-3 rounded-lg text-sm font-medium transition',
              active ? 'bg-clay-500 text-cream-50' : 'text-ink-700 hover:bg-cream-100',
            )}
          >
            {p}
          </button>
        );
      })}
      <button
        type="button"
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
        aria-label={t('pagination.next')}
        className="h-9 w-9 grid place-items-center rounded-lg text-ink-700 hover:bg-cream-100 disabled:opacity-30 disabled:cursor-not-allowed"
      >
        <Icon name="chevron-right" size={16} />
      </button>
    </nav>
  );
}
