import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';

export function Footer() {
  const [email, setEmail] = useState('');
  const toast = useToast();

  return (
    <footer className="mt-24 border-t border-cream-200 bg-cream-100/40">
      <div className="max-w-[1280px] mx-auto px-6 py-12 grid md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div
              className="h-7 w-7 rounded-full grid place-items-center"
              style={{ background: 'var(--accent)' }}
              aria-hidden="true"
            >
              <span className="font-display text-cream-50 text-base leading-none">m</span>
            </div>
            <span className="font-display text-lg">MM Shop</span>
          </div>
          <p className="text-sm text-ink-500 max-w-xs">
            Considered baby &amp; kids essentials, made for the long stretch from newborn to toddler.
          </p>
        </div>
        <div>
          <h4 className="text-xs uppercase tracking-wider text-ink-500 mb-3">Shop</h4>
          <ul className="flex flex-col gap-2 text-sm text-ink-700">
            <li>
              <Link to="/catalog" className="hover:text-ink-900 transition">
                All products
              </Link>
            </li>
            <li>
              <Link to="/catalog/pacifiers" className="hover:text-ink-900 transition">
                Pacifiers
              </Link>
            </li>
            <li>
              <Link to="/catalog/bottles" className="hover:text-ink-900 transition">
                Bottles
              </Link>
            </li>
            <li>
              <Link to="/catalog/toys" className="hover:text-ink-900 transition">
                Toys
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="text-xs uppercase tracking-wider text-ink-500 mb-3">Help</h4>
          <ul className="flex flex-col gap-2 text-sm text-ink-700">
            <li>Shipping &amp; returns</li>
            <li>Care &amp; safety</li>
            <li>Contact</li>
          </ul>
        </div>
        <div>
          <h4 className="text-xs uppercase tracking-wider text-ink-500 mb-3">Stay close</h4>
          <p className="text-sm text-ink-600 mb-3">Notes from the studio, twice a month.</p>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!email) return;
              console.log('[newsletter] subscribe', email);
              toast(`Thanks — we’ll keep you in the loop`, 'ok');
              setEmail('');
            }}
          >
            <Input
              type="email"
              placeholder="you@home.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-label="Email address"
            />
            <Button type="submit" variant="primary" size="md">
              Join
            </Button>
          </form>
        </div>
      </div>
      <div className="border-t border-cream-200 px-6 py-4 max-w-[1280px] mx-auto flex justify-between text-xs text-ink-500">
        <span>© 2026 MM Shop, Ltd.</span>
        <span>Made with quiet hands</span>
      </div>
    </footer>
  );
}
