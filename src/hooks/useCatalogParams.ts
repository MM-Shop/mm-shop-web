import { useSearchParams } from 'react-router-dom';
import type { SortKey } from '@/store/api/catalogApi';

const SORT_KEYS: readonly SortKey[] = ['name', 'newest'];

function isSortKey(s: string | null): s is SortKey {
  return !!s && (SORT_KEYS as readonly string[]).includes(s);
}

export interface CatalogParams {
  sort: SortKey;
  page: number;
  search: string;
}

export function useCatalogParams(): {
  params: CatalogParams;
  setSort: (sort: SortKey) => void;
  setPage: (page: number) => void;
  setSearch: (search: string) => void;
} {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawSort = searchParams.get('sort');
  const sort: SortKey = isSortKey(rawSort) ? rawSort : 'name';

  const rawPage = parseInt(searchParams.get('page') ?? '1', 10);
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;

  const search = searchParams.get('search') ?? '';

  function setSort(next: SortKey) {
    setSearchParams((prev) => {
      const sp = new URLSearchParams(prev);
      sp.set('sort', next);
      sp.set('page', '1');
      return sp;
    });
  }

  function setPage(next: number) {
    setSearchParams((prev) => {
      const sp = new URLSearchParams(prev);
      if (next <= 1) sp.delete('page');
      else sp.set('page', String(next));
      return sp;
    });
  }

  function setSearch(next: string) {
    setSearchParams((prev) => {
      const sp = new URLSearchParams(prev);
      // Store the raw value: the input is controlled by this param, so trimming
      // here would swallow every space the user types. Consumers trim instead.
      if (next) sp.set('search', next);
      else sp.delete('search');
      sp.delete('page');
      return sp;
    });
  }

  return { params: { sort, page, search }, setSort, setPage, setSearch };
}
