import type { I18n, Messages } from '@lingui/core';

export const locales = {
  en: 'English',
  id: 'Indonesian',
};

export const isLocaleValid = (locale: string) =>
  Object.keys(locales).includes(locale);

export const defaultLocale = 'en';

/**
 * Get locale for client-side initialization
 * Checks URL params, localStorage, then falls back to default
 */
export function getClientLocale(): string {
  // Check URL params (e.g., ?locale=id)
  if (typeof window !== 'undefined') {
    const urlParams = new URLSearchParams(window.location.search);
    const urlLocale = urlParams.get('locale');
    if (urlLocale && isLocaleValid(urlLocale)) {
      return urlLocale;
    }

    // Could add localStorage check here in the future
    // const storedLocale = localStorage.getItem('locale');
    // if (storedLocale && isLocaleValid(storedLocale)) {
    //   return storedLocale;
    // }
  }

  return defaultLocale;
}

/**
 * Auto-discover and load all translation catalogs (global + all features)
 * @param locale any locale string
 */
async function loadAllCatalogs(locale: string) {
  // Define all catalogs to load
  const catalogs = [
    // Global translations (header, common UI)
    () => import(`../../locales/global-${locale}.po`),
    // Feature-specific translations
    () => import(`../../routes/auth/-locales/auth-${locale}.po`),
    () => import(`../../routes/todos/-locales/todos-${locale}.po`),
  ];

  // Load all catalogs in parallel
  const catalogPromises = catalogs.map(async (importFn) => {
    try {
      const catalog = await importFn();
      return catalog.messages || {};
    } catch (_error) {
      return {};
    }
  });

  const allCatalogs = await Promise.all(catalogPromises);

  // Merge all catalogs into single messages object
  return Object.assign({}, ...allCatalogs) as Messages;
}

// Merged catalogs per supported locale. Loading is memoized so a server does
// the dynamic imports and the merge once, not on every request.
const messagesByLocale = new Map<string, Promise<Messages>>();

export function loadMessages(locale: string): Promise<Messages> {
  const key = isLocaleValid(locale) ? locale : defaultLocale;
  let loaded = messagesByLocale.get(key);
  if (!loaded) {
    loaded = loadAllCatalogs(key);
    messagesByLocale.set(key, loaded);
  }
  return loaded;
}

export async function dynamicActivate(i18n: I18n, locale: string) {
  // Load and activate with merged translations
  i18n.loadAndActivate({ locale, messages: await loadMessages(locale) });
}
