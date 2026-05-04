import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/utils/classNames';

interface NavItem {
  label: string;
  to: string;
  end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Shop all', to: '/catalog', end: true },
  { label: 'Pacifiers', to: '/catalog/pacifiers' },
  { label: 'Bottles', to: '/catalog/bottles' },
  { label: 'Toys', to: '/catalog/toys' },
  { label: 'Sleep', to: '/catalog/sleep' },
];

function useCartCount(): number {
  return 0;
}

export function Header() {
  const [open, setOpen] = useState(false);
  const drawerId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const cartCount = useCartCount();

  useEffect(() => {
    if (open) firstLinkRef.current?.focus();
  }, [open]);

  function close() {
    setOpen(false);
    toggleRef.current?.focus();
  }

  return (
    <header className="sticky top-0 z-30 bg-cream-50/85 backdrop-blur border-b border-cream-200">
      <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-6">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2 group" aria-label="MM Shop home">
            <div
              className="h-8 w-8 rounded-full grid place-items-center"
              style={{ background: 'var(--accent)' }}
              aria-hidden="true"
            >
              <span className="font-display text-cream-50 text-lg leading-none">m</span>
            </div>
            <span className="font-display text-xl tracking-tight whitespace-nowrap">MM Shop</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6" aria-label="Primary">
            {NAV_ITEMS.map((l) => (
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
          <button
            type="button"
            className="h-10 w-10 grid place-items-center rounded-lg hover:bg-cream-100 text-ink-700 transition opacity-60 cursor-not-allowed"
            aria-label="Search (coming soon)"
            disabled
          >
            <Icon name="search" size={18} />
          </button>
          <button
            type="button"
            className="h-10 w-10 grid place-items-center rounded-lg hover:bg-cream-100 text-ink-700 transition relative"
            aria-label={`Cart${cartCount > 0 ? ` (${cartCount})` : ''}`}
          >
            <Icon name="cart" size={18} />
            {cartCount > 0 && (
              <span
                className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full"
                style={{ background: 'var(--accent)' }}
                aria-hidden="true"
              />
            )}
          </button>
          <button
            ref={toggleRef}
            type="button"
            className="md:hidden h-10 w-10 grid place-items-center rounded-lg hover:bg-cream-100 text-ink-700"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls={drawerId}
          >
            <Icon name={open ? 'close' : 'menu'} size={18} />
          </button>
        </div>
      </div>
      {open && (
        <div id={drawerId} className="md:hidden border-t border-cream-200 bg-cream-50">
          <div className="px-6 py-3 flex flex-col gap-1">
            {NAV_ITEMS.map((l, i) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                ref={i === 0 ? firstLinkRef : undefined}
                onClick={close}
                className={({ isActive }) =>
                  cn('py-2 text-sm', isActive ? 'text-ink-900' : 'text-ink-700 hover:text-ink-900')
                }
              >
                {l.label}
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
