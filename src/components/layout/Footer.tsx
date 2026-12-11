import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useGetCategoriesQuery } from '@/store/api/categoriesApi';
import { useGetContactsQuery } from '@/store/api/contactsApi';
import { Icon } from '@/components/ui/Icon';
import {
  contactHref,
  contactIcon,
  contactLabel,
  isExternalContact,
} from '@/utils/contactLink';

export function Footer() {
  const { t } = useTranslation('common');
  const { data: categories } = useGetCategoriesQuery();
  const { data: contacts } = useGetContactsQuery();
  const sortedCategories = [...(categories ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <footer className="mt-24 border-t border-cream-200 bg-cream-100/40">
      <div className="max-w-[1280px] mx-auto px-3 py-6 sm:px-6 sm:py-12 grid md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <img src="/nuk.png" alt="NUK" className="h-8 w-auto object-contain" />
          </div>
          <p className="text-sm text-ink-500 max-w-xs">
            {t('footer.description')}
          </p>
        </div>
        <div>
          <h4 className="text-xs uppercase tracking-wider text-ink-500 mb-3">{t('footer.categories')}</h4>
          <ul className="flex flex-col gap-2 text-sm text-ink-700">
            <li>
              <Link to="/catalog" className="hover:text-ink-650 transition">
                {t('nav.allCategories')}
              </Link>
            </li>
            {sortedCategories.map((c) => (
              <li key={c.id}>
                <Link to={`/catalog/${c.slug}`} className="hover:text-ink-650 transition">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-xs uppercase tracking-wider text-ink-500 mb-3">{t('footer.contact')}</h4>
          <ul className="flex flex-col gap-2 text-sm text-ink-700">
            {(contacts ?? []).map((contact) => {
              const external = isExternalContact(contact.kind);
              return (
                <li key={contact.kind}>
                  <a
                    href={contactHref(contact)}
                    {...(external
                      ? { target: '_blank', rel: 'noreferrer noopener' }
                      : {})}
                    className="inline-flex items-center gap-2 hover:text-ink-650 transition"
                  >
                    <Icon
                      name={contactIcon(contact.kind)}
                      size={16}
                      className="text-ink-500"
                    />
                    {contactLabel(contact)}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <div className="border-t border-cream-200 px-3 sm:px-6 py-4 max-w-[1280px] mx-auto flex justify-between text-xs text-ink-500">
        <span>{t('footer.copyright')}</span>
        <span>{t('footer.tagline')}</span>
      </div>
    </footer>
  );
}
