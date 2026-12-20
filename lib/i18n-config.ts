export interface LocaleDefinition {
  code: string;
  lang: string;
  name: string;
  shortLabel: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LOCALES: readonly LocaleDefinition[] = [
  { code: 'en-GB', lang: 'en', name: 'English (UK)', shortLabel: 'EN', dir: 'ltr' },
  { code: 'es-ES', lang: 'es', name: 'Spanish (Español)', shortLabel: 'ES', dir: 'ltr' },
  { code: 'fr-FR', lang: 'fr', name: 'French (Français)', shortLabel: 'FR', dir: 'ltr' },
  { code: 'de-DE', lang: 'de', name: 'German (Deutsch)', shortLabel: 'DE', dir: 'ltr' },
  { code: 'pt-PT', lang: 'pt', name: 'Portuguese (Português)', shortLabel: 'PT', dir: 'ltr' },
  { code: 'ar-AE', lang: 'ar', name: 'Arabic (العربية)', shortLabel: 'AR', dir: 'rtl' },
  { code: 'hi-IN', lang: 'hi', name: 'Hindi (हिन्दी)', shortLabel: 'HI', dir: 'ltr' },
  { code: 'ru-RU', lang: 'ru', name: 'Russian (Русский)', shortLabel: 'RU', dir: 'ltr' },
  { code: 'he-IL', lang: 'he', name: 'Hebrew (עברית)', shortLabel: 'HE', dir: 'rtl' },
] as const;

export const SUPPORTED_CURRENCIES = [
  { code: 'GBP', name: 'British Pound (£)' },
  { code: 'EUR', name: 'Euro (€)' },
  { code: 'AED', name: 'UAE Dirham (د.إ)' },
  { code: 'INR', name: 'Indian Rupee (₹)' },
] as const;

const LANGUAGE_NAME_MAP: Record<string, string> = {
  en: 'English',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  pt: 'Portuguese',
  hi: 'Hindi',
  ar: 'Arabic',
  ru: 'Russian',
  he: 'Hebrew',
};

const RTL_LANGS = new Set(['ar', 'he']);

export function getLanguageCode(locale: string): string {
  return (locale || 'en').split('-')[0].toLowerCase();
}

export function getLanguageName(locale: string): string {
  return LANGUAGE_NAME_MAP[getLanguageCode(locale)] || 'English';
}

export function isRtlLocale(locale: string): boolean {
  return RTL_LANGS.has(getLanguageCode(locale));
}

export function getLocaleMeta(locale: string): LocaleDefinition {
  const exact = SUPPORTED_LOCALES.find((l) => l.code === locale);
  if (exact) return exact;
  const lang = getLanguageCode(locale);
  return SUPPORTED_LOCALES.find((l) => l.lang === lang) || SUPPORTED_LOCALES[0];
}
