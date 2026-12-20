"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n-provider";
import { lookupStaticTranslation } from "@/lib/translations";
import { fetchCachedTranslation } from "@/components/TranslatedText";

export function useTranslatedString(text: string): string {
  const { locale, lang } = useI18n();
  const staticHit = lang === "en" || !text ? text : lookupStaticTranslation(text, lang);
  const cacheKey = `${lang}:0:${text}`;
  const [asyncTranslated, setAsyncTranslated] = useState<{ key: string; value: string } | null>(null);

  useEffect(() => {
    if (lang === "en" || !text || staticHit !== null) return;

    let isMounted = true;
    void fetchCachedTranslation(text, locale, false).then((resolved) => {
      if (isMounted && resolved !== null) {
        setAsyncTranslated({ key: cacheKey, value: resolved });
      }
    });

    return () => {
      isMounted = false;
    };
  }, [text, locale, lang, staticHit, cacheKey]);

  if (staticHit !== null) return staticHit;
  return asyncTranslated?.key === cacheKey ? asyncTranslated.value : text;
}

export default useTranslatedString;
