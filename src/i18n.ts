import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

export const SUPPORTED_LOCALES = ['en', 'hy'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';
const LOCALE_KEY = 'mm_locale';
const NAMESPACES = ['common', 'home', 'catalog', 'product'] as const;

export function getStoredLocale(): Locale {
  const v = localStorage.getItem(LOCALE_KEY);
  return (SUPPORTED_LOCALES as readonly string[]).includes(v ?? '')
    ? (v as Locale)
    : DEFAULT_LOCALE;
}

export function setStoredLocale(locale: Locale) {
  localStorage.setItem(LOCALE_KEY, locale);
}

async function loadNamespaces(locale: Locale): Promise<Record<string, unknown>> {
  const results = await Promise.all(
    NAMESPACES.map((ns) =>
      fetch(`/locales/${locale}/${ns}.json`).then((r) => r.json() as Promise<unknown>),
    ),
  );
  return Object.fromEntries(NAMESPACES.map((ns, i) => [ns, results[i]]));
}

// Tracks which locales have been loaded so we don't re-fetch.
const loaded = new Set<Locale>();

export async function initI18n() {
  const locale = getStoredLocale();
  const translations = await loadNamespaces(locale);
  loaded.add(locale);

  const resources: Record<string, Record<string, unknown>> = {
    [locale]: translations,
  };

  // Pre-load English as a fallback if current locale isn't English.
  if (locale !== DEFAULT_LOCALE) {
    const enTranslations = await loadNamespaces(DEFAULT_LOCALE);
    resources[DEFAULT_LOCALE] = enTranslations;
    loaded.add(DEFAULT_LOCALE);
  }

  await i18n.use(initReactI18next).init({
    lng: locale,
    fallbackLng: DEFAULT_LOCALE,
    defaultNS: 'common',
    ns: NAMESPACES as unknown as string[],
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resources: resources as any,
    interpolation: { escapeValue: false },
  });
}

export async function changeLocale(locale: Locale) {
  if (!loaded.has(locale)) {
    const translations = await loadNamespaces(locale);
    for (const [ns, msgs] of Object.entries(translations)) {
      i18n.addResourceBundle(locale, ns, msgs, true, true);
    }
    loaded.add(locale);
  }
  setStoredLocale(locale);
  await i18n.changeLanguage(locale);
  window.dispatchEvent(new CustomEvent('mm:locale-change'));
}

export default i18n;
