import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useGetCategoriesQuery } from '@/store/api/categoriesApi';
import { Icon } from '@/components/ui/Icon';

const CONTACT_PHONE = '+37477553799';
const CONTACT_EMAIL = 'sevoyanhov@gmail.com';
const INSTAGRAM_URL = 'https://www.instagram.com/nukarmenia/';

export function Footer() {
  const { t } = useTranslation('common');
  const { data: categories } = useGetCategoriesQuery();
  const sortedCategories = [...(categories ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <footer className="mt-24 border-t border-cream-200 bg-cream-100/40">
      <div className="max-w-[1280px] mx-auto px-6 py-12 grid md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <img src="/nuk.png" alt="NUK" className="h-8 w-auto object-contain" />
            <span className="font-display text-lg">- Armenia</span>
          </div>
          <p className="text-sm text-ink-500 max-w-xs">
            {t('footer.description')}
          </p>
        </div>
        <div>
          <h4 className="text-xs uppercase tracking-wider text-ink-500 mb-3">{t('footer.categories')}</h4>
          <ul className="flex flex-col gap-2 text-sm text-ink-700">
            <li>
              <Link to="/catalog" className="hover:text-ink-900 transition">
                {t('nav.allCategories')}
              </Link>
            </li>
            {sortedCategories.map((c) => (
              <li key={c.id}>
                <Link to={`/catalog/${c.slug}`} className="hover:text-ink-900 transition">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-xs uppercase tracking-wider text-ink-500 mb-3">{t('footer.contact')}</h4>
          <ul className="flex flex-col gap-2 text-sm text-ink-700">
            <li>
              <a
                href={`tel:${CONTACT_PHONE}`}
                className="inline-flex items-center gap-2 hover:text-ink-900 transition"
              >
                <Icon name="phone" size={16} className="text-ink-500" />
                {CONTACT_PHONE}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex items-center gap-2 hover:text-ink-900 transition"
              >
                <Icon name="mail" size={16} className="text-ink-500" />
                {CONTACT_EMAIL}
              </a>
            </li>
            <li>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-2 hover:text-ink-900 transition"
              >
                <Icon name="instagram" size={16} className="text-ink-500" />
                @nukarmenia
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-cream-200 px-6 py-4 max-w-[1280px] mx-auto flex justify-between text-xs text-ink-500">
        <span>{t('footer.copyright')}</span>
        <span>{t('footer.tagline')}</span>
      </div>
    </footer>
  );
}
