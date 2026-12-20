import { describe, it, expect } from 'vitest';
import { TRANSLATIONS, lookupStaticTranslation } from '@/lib/translations';
import { SUPPORTED_LOCALES, isRtlLocale, getLanguageCode, getLanguageName } from '@/lib/i18n-config';

describe('i18n configuration & dictionary integrity', () => {
  const enKeys = Object.keys(TRANSLATIONS.en || {});

  it('defines 9 supported locales with exact RTL flags', () => {
    expect(SUPPORTED_LOCALES).toHaveLength(9);
    expect(isRtlLocale('ar-AE')).toBe(true);
    expect(isRtlLocale('he-IL')).toBe(true);
    expect(isRtlLocale('en-GB')).toBe(false);
    expect(isRtlLocale('hi-IN')).toBe(false);
    expect(isRtlLocale('fr-FR')).toBe(false);
  });

  it('parses language codes and names cleanly', () => {
    expect(getLanguageCode('ar-AE')).toBe('ar');
    expect(getLanguageCode('en-GB')).toBe('en');
    expect(getLanguageName('hi-IN')).toBe('Hindi');
    expect(getLanguageName('xx-YY')).toBe('English');
  });

  it('maintains 100% key parity and non-empty values across all 9 languages', () => {
    for (const loc of SUPPORTED_LOCALES) {
      const dict = TRANSLATIONS[loc.lang];
      expect(dict, `missing dictionary for ${loc.lang}`).toBeDefined();
      const missing = enKeys.filter((k) => !(k in dict));
      const extra = Object.keys(dict).filter((k) => !(k in TRANSLATIONS.en));
      const empty = Object.entries(dict).filter(([, v]) => !v.trim()).map(([k]) => k);
      expect(missing, `${loc.lang} missing keys: ${missing.join(', ')}`).toEqual([]);
      expect(extra, `${loc.lang} extra keys: ${extra.join(', ')}`).toEqual([]);
      expect(empty, `${loc.lang} empty values: ${empty.join(', ')}`).toEqual([]);
    }
  });

  it('resolves shared navigation, footer, and portal strings synchronously via lookupStaticTranslation', () => {
    expect(lookupStaticTranslation('About Us', 'hi')).toBe('हमारे बारे में');
    expect(lookupStaticTranslation('Book Now', 'ar')).toBe('احجز الآن');
    expect(lookupStaticTranslation('Our Business', 'es')).toBe('Nuestros Negocios');
    expect(lookupStaticTranslation('Customer Portal', 'fr')).toBe('Espace Client');
    expect(lookupStaticTranslation('All rights reserved.', 'de')).toBe('Alle Rechte vorbehalten.');
    expect(lookupStaticTranslation('Home', 'he')).toBe('דף הבית');
    expect(lookupStaticTranslation('Something Not In Static Dict', 'es')).toBeNull();
    expect(lookupStaticTranslation('Book Now', 'en')).toBe('Book Now');
  });
});
