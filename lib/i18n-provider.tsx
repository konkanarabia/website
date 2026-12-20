"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback, useMemo } from "react";
import { DEFAULT_LOCALE, DEFAULT_CURRENCY } from "@/lib/currency";
import { getLanguageCode, isRtlLocale } from "@/lib/i18n-config";
import { TRANSLATIONS } from "@/lib/translations";
import { isPackLoaded, loadLanguagePack } from "@/lib/i18n/pack-loader";

const LOCALE_STORAGE_KEY = 'user-locale';
const CURRENCY_STORAGE_KEY = 'user-currency';

interface I18nContextType {
  locale: string;
  lang: string;
  dir: 'ltr' | 'rtl';
  isRtl: boolean;
  packReady: boolean;
  packVersion: number;
  currency: string;
  setLocale: (locale: string) => void;
  setCurrency: (currency: string) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextType>({
  locale: DEFAULT_LOCALE,
  lang: getLanguageCode(DEFAULT_LOCALE),
  dir: 'ltr',
  isRtl: false,
  packReady: true,
  packVersion: 0,
  currency: DEFAULT_CURRENCY,
  setLocale: () => {},
  setCurrency: () => {},
  t: (key: string) => TRANSLATIONS.en?.[key] || key,
});

export const useI18n = () => useContext(I18nContext);

interface I18nProviderProps {
  children: ReactNode;
  initialLocale?: string;
  initialCurrency?: string;
}

export function I18nProvider({
  children,
  initialLocale = DEFAULT_LOCALE,
  initialCurrency = DEFAULT_CURRENCY,
}: I18nProviderProps) {
  const [locale, setLocaleState] = useState(initialLocale);
  const [currency, setCurrencyState] = useState(initialCurrency);
  const [packVersion, setPackVersion] = useState(0);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLocale = localStorage.getItem(LOCALE_STORAGE_KEY);
      const savedCurrency = localStorage.getItem(CURRENCY_STORAGE_KEY);

      if (savedLocale) setLocaleState(savedLocale);
      if (savedCurrency) setCurrencyState(savedCurrency);
    }
  }, []);

  const lang = getLanguageCode(locale);
  const isRtl = isRtlLocale(locale);
  const dir: 'ltr' | 'rtl' = isRtl ? 'rtl' : 'ltr';
  const packReady = isPackLoaded(lang);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
      document.documentElement.dir = dir;
    }
  }, [lang, dir]);

  useEffect(() => {
    if (lang === 'en' || isPackLoaded(lang)) return;
    let active = true;
    void loadLanguagePack(lang).then(() => {
      if (active) setPackVersion((v) => v + 1);
    });
    return () => {
      active = false;
    };
  }, [lang]);

  const setLocale = useCallback((newLocale: string) => {
    setLocaleState(newLocale);
    if (typeof window !== 'undefined') {
      localStorage.setItem(LOCALE_STORAGE_KEY, newLocale);
    }
  }, []);

  const setCurrency = useCallback((newCurrency: string) => {
    setCurrencyState(newCurrency);
    if (typeof window !== 'undefined') {
      localStorage.setItem(CURRENCY_STORAGE_KEY, newCurrency);
    }
  }, []);

  const t = useCallback(
    (key: string): string => {
      const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
      return dict[key] || TRANSLATIONS.en[key] || key;
    },
    [lang],
  );

  const value = useMemo(
    () => ({ locale, lang, dir, isRtl, packReady, packVersion, currency, setLocale, setCurrency, t }),
    [locale, lang, dir, isRtl, packReady, packVersion, currency, setLocale, setCurrency, t],
  );

  return (
    <I18nContext.Provider value={value}>
      {children}
    </I18nContext.Provider>
  );
}
