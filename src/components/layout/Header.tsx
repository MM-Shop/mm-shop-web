import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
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

/** Horizontal scroll state for the desktop nav strip: which edges have hidden
 *  items (drives the arrow buttons), vertical wheel → horizontal scroll for mouse
 *  users, and keeping the active link in view after navigation. */
function useNavScroll(deps: unknown[]) {
  const ref = useRef<HTMLElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      setEdges({ start: el.scrollLeft > 1, end: el.scrollLeft < max - 1 });
    };
    const onWheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    el.addEventListener('wheel', onWheel, { passive: false });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', update);
      el.removeEventListener('wheel', onWheel);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    const active = ref.current?.querySelector<HTMLElement>('[aria-current="page"]');
    active?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  function scrollPage(direction: 1 | -1) {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.7, behavior: 'smooth' });
  }

  return { ref, edges, scrollPage };
}

export function Header() {
  const navigate = useNavigate();
  const { t } = useTranslation('common');
  const { data: categories } = useGetCategoriesQuery();
  const navItems = buildNavItems(categories, t('nav.allCategories'));
  const [navOpen, setNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const { pathname } = useLocation();
  const { ref: navStripRef, edges: navEdges, scrollPage: scrollNav } = useNavScroll([pathname, navItems.length]);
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
        <div className="flex flex-1 items-center gap-4 min-w-0">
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
                        'flex items-center px-3 h-9 text-sm font-semibold transition',
                        isActive ? 'bg-clay-500 text-cream-50' : 'text-ink-700 hover:bg-cream-100',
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
          <div className="relative hidden md:flex min-w-0">
            <nav
              ref={navStripRef}
              className="flex min-w-0 items-center gap-1 overflow-x-auto no-scrollbar"
              aria-label="Primary"
            >
              {navItems.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.end}
                  className={({ isActive }) =>
                    cn(
                      'h-9 px-3 rounded-lg text-sm font-semibold flex shrink-0 items-center whitespace-nowrap transition',
                      isActive ? 'bg-clay-500 text-cream-50' : 'text-ink-700 hover:bg-cream-100',
                    )
                  }
                >
                  {l.label}
                </NavLink>
              ))}
            </nav>
            {/* Arrows appear only on the side that has hidden items, so a strip
              that happens to cut cleanly between items still reads as more. */}
            {navEdges.start && (
              <div className="absolute inset-y-0 left-0 flex items-center pr-6 bg-gradient-to-r from-cream-50 from-60% to-transparent">
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => scrollNav(-1)}
                  aria-label={t('nav.scrollBack')}
                  className="h-8 w-8 grid place-items-center rounded-full border border-cream-200 bg-cream-50 shadow-sm text-ink-700 hover:bg-cream-100 transition"
                >
                  <Icon name="chevron-left" size={14} />
                </button>
              </div>
            )}
            {navEdges.end && (
              <div className="absolute inset-y-0 right-0 flex items-center pl-6 bg-gradient-to-l from-cream-50 from-60% to-transparent">
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => scrollNav(1)}
                  aria-label={t('nav.scrollForward')}
                  className="h-8 w-8 grid place-items-center rounded-full border border-cream-200 bg-cream-50 shadow-sm text-ink-700 hover:bg-cream-100 transition"
                >
                  <Icon name="chevron-right" size={14} />
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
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
