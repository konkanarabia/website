"use client";

import React, { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n-provider";
import { lookupStaticTranslation } from "@/lib/translations";
import { translateTextAction } from "@/app/actions/translate";

const clientResultCache = new Map<string, string>();
const inFlightRequests = new Map<string, Promise<string | null>>();

export function fetchCachedTranslation(
  text: string,
  locale: string,
  isHtml = false,
): Promise<string | null> {
  const lang = locale.split("-")[0].toLowerCase();
  if (lang === "en" || !text.trim()) return Promise.resolve(text);

  const staticHit = lookupStaticTranslation(text, lang);
  if (staticHit !== null) return Promise.resolve(staticHit);

  const cacheKey = `${lang}:${isHtml ? "1" : "0"}:${text}`;
  const cached = clientResultCache.get(cacheKey);
  if (cached !== undefined) return Promise.resolve(cached);

  const existing = inFlightRequests.get(cacheKey);
  if (existing) return existing;

  const promise = translateTextAction(text, locale, { html: isHtml })
    .then((result) => {
      if (result.success && typeof result.text === "string") {
        clientResultCache.set(cacheKey, result.text);
        return result.text;
      }
      return null;
    })
    .catch((error) => {
      console.error("Failed to translate:", error);
      return null;
    })
    .finally(() => {
      inFlightRequests.delete(cacheKey);
    });

  inFlightRequests.set(cacheKey, promise);
  return promise;
}

interface TranslatedTextProps {
  text: string;
  isHtml?: boolean;
  className?: string;
  fallback?: React.ReactNode;
}

export function TranslatedText({
  text,
  isHtml = false,
  className,
  fallback,
}: TranslatedTextProps) {
  const { locale, lang, packReady, packVersion } = useI18n();
  const staticHit = lang === "en" || !text ? text : lookupStaticTranslation(text, lang);
  const [asyncTranslated, setAsyncTranslated] = useState<{ key: string; value: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const cacheKey = `${lang}:${isHtml ? "1" : "0"}:${text}`;

  useEffect(() => {
    if (lang === "en" || !text || staticHit !== null || !packReady) {
      setLoading(false);
      return;
    }

    let isMounted = true;
    setLoading(true);
    void fetchCachedTranslation(text, locale, isHtml).then((resolved) => {
      if (isMounted) {
        if (resolved !== null) {
          setAsyncTranslated({ key: cacheKey, value: resolved });
        }
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [text, locale, lang, isHtml, staticHit, packReady, packVersion, cacheKey]);

  const resolvedText =
    staticHit !== null
      ? staticHit
      : asyncTranslated?.key === cacheKey
        ? asyncTranslated.value
        : text;

  if (loading && staticHit === null && fallback) {
    return <span className={className}>{fallback}</span>;
  }

  if (isHtml) {
    return (
      <span
        className={className}
        dangerouslySetInnerHTML={{ __html: resolvedText }}
      />
    );
  }

  return <span className={className}>{resolvedText}</span>;
}

export default TranslatedText;
