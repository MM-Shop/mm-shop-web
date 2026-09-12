import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/ui/Icon';
import { SearchInput } from '@/components/ui/SearchInput';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { useGetCategoriesQuery } from '@/store/api/categoriesApi';
import type { CategoryNode } from '@/api/types';
import { cn } from '@/utils/classNames';

interface NavItem {
  label: string;
  to: string;
  end?: boolean;
}

function buildNavItems(categories: CategoryNode[] | undefined, allCategoriesLabel: string): NavItem[] {
  const items: NavItem[] = [{ label: allCategoriesLabel, to: '/catalog', end: true }];
  if (!categories) return items;
  const sorted = [...categories].sort((a, b) => a.sortOrder - b.sortOrder);
  for (const c of sorted) {
    items.push({ label: c.name, to: `/catalog/${c.slug}` });
  }
  return items;
}

function useDismiss(open: boolean, close: () => void, ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) close();
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') close();
    }
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close, ref]);
}

export function Header() {
  const navigate = useNavigate();
  const { t } = useTranslation('common');
  const { data: categories } = useGetCategoriesQuery();
  const navItems = buildNavItems(categories, t('nav.allCategories'));
  const [navOpen, setNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const navRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useDismiss(navOpen, () => setNavOpen(false), navRef);
  useDismiss(searchOpen, () => setSearchOpen(false), searchRef);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  function submitSearch(value: string) {
    const trimmed = value.trim();
    if (!trimmed) return;
    navigate(`/catalog?search=${encodeURIComponent(trimmed)}`);
    setSearchOpen(false);
    setSearchValue('');
  }

  return (
    <header className="sticky top-0 z-30 bg-cream-50/85 backdrop-blur border-b border-cream-200">
      <div className="max-w-[1280px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-6">
        <div className="flex items-center gap-4 min-w-0">
          <div ref={navRef} className="relative md:hidden">
            <button
              type="button"
              onClick={() => setNavOpen((o) => !o)}
              aria-label={navOpen ? t('nav.closeMenu') : t('nav.openMenu')}
              aria-haspopup="menu"
              aria-expanded={navOpen}
              className="h-9 w-9 grid place-items-center rounded-lg border border-cream-200 hover:bg-cream-100 text-ink-700 transition"
            >
              <Icon name={navOpen ? 'close' : 'menu'} size={16} />
            </button>
            {navOpen && (
              <div
                role="menu"
                className="absolute left-0 mt-2 min-w-52 rounded-xl bg-cream-50 border border-cream-200 shadow-card py-1 z-40"
              >
                {navItems.map((l) => (
                  <NavLink
                    key={l.to}
                    to={l.to}
                    end={l.end}
                    onClick={() => setNavOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center px-3 h-9 text-sm transition',
                        isActive ? 'bg-ink-900 text-cream-50' : 'text-ink-700 hover:bg-cream-100',
                      )
                    }
                  >
                    {l.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
          <Link to="/" className="flex items-center gap-2 group shrink-0" aria-label="NUK home">
            <img src="/nuk.png" alt="NUK" className="h-8 w-auto object-contain" />
          </Link>
          <nav className="hidden md:flex items-center gap-6" aria-label="Primary">
            {navItems.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  cn(
                    'text-sm transition relative py-1',
                    isActive ? 'text-ink-900' : 'text-ink-600 hover:text-ink-900',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {l.label}
                    {isActive && (
                      <span
                        className="absolute -bottom-[18px] left-0 right-0 h-[2px]"
                        style={{ background: 'var(--accent)' }}
                        aria-hidden="true"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-1">
          <LanguageSwitcher />
          <div ref={searchRef} className="relative">
            <button
              type="button"
              onClick={() => setSearchOpen((o) => !o)}
              aria-label={searchOpen ? t('search.close') : t('search.open')}
              aria-haspopup="dialog"
              aria-expanded={searchOpen}
              className="h-10 w-10 grid place-items-center rounded-lg hover:bg-cream-100 text-ink-700 transition"
            >
              <Icon name={searchOpen ? 'close' : 'search'} size={18} />
            </button>
            {searchOpen && (
              <div
                role="dialog"
                aria-label={t('search.label')}
                className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl bg-cream-50 border border-cream-200 shadow-card p-2 z-40"
              >
                <SearchInput
                  ref={searchInputRef}
                  value={searchValue}
                  onChange={setSearchValue}
                  onSubmit={submitSearch}
                  placeholder={t('search.placeholder')}
                  aria-label={t('search.label')}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
