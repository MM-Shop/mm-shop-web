import { useTranslation } from 'react-i18next';
import { changeLocale, SUPPORTED_LOCALES, type Locale } from '@/i18n';
import { cn } from '@/utils/classNames';

const LOCALE_LABELS: Record<Locale, string> = { en: 'EN', hy: 'ՀԱ' };

export function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const current = i18n.language as Locale;

  return (
    <div className="flex items-center gap-0.5" aria-label="Language">
      {SUPPORTED_LOCALES.map((locale) => (
        <button
          key={locale}
          type="button"
          onClick={() => void changeLocale(locale)}
          aria-pressed={current === locale}
          className={cn(
            'h-8 px-2.5 rounded-lg text-xs font-semibold transition',
            current === locale
              ? 'bg-clay-500 text-cream-50'
              : 'text-ink-600 hover:bg-cream-100 hover:text-ink-650',
          )}
        >
          {LOCALE_LABELS[locale]}
        </button>
      ))}
    </div>
  );
}
