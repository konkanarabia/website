"use client";

import React, { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n-provider";
import { lookupStaticTranslation } from "@/lib/translations";
import { translateTextsBatchAction } from "@/app/actions/translate";
import { sanitizeInlineHtml } from "@/lib/inline-html";

const clientResultCache = new Map<string, string>();

type PendingEntry = {
  text: string;
  isHtml: boolean;
  resolve: (value: string | null) => void;
};

const batchQueues = new Map<
  string,
  { timer: ReturnType<typeof setTimeout> | null; entries: PendingEntry[] }
>();

function flushBatch(lang: string, locale: string) {
  const queue = batchQueues.get(lang);
  if (!queue || queue.entries.length === 0) return;
  const current = queue.entries.splice(0, 100);
  queue.timer = null;

  const uniqueTexts = Array.from(new Set(current.map((e) => e.text)));
  const htmlTexts = Array.from(new Set(current.filter((e) => e.isHtml).map((e) => e.text)));

  void translateTextsBatchAction(uniqueTexts, locale, htmlTexts)
    .then((result) => {
      const map = result.success && result.map ? result.map : {};
      for (const entry of current) {
        const hit = map[entry.text];
        const value = typeof hit === "string" && hit.length > 0 ? hit : entry.text;
        clientResultCache.set(`${lang}:${entry.isHtml ? "1" : "0"}:${entry.text}`, value);
        entry.resolve(value);
      }
    })
    .catch((error) => {
      console.error("Failed to translate batch:", error);
      for (const entry of current) entry.resolve(null);
    })
    .finally(() => {
      if (queue.entries.length > 0 && !queue.timer) {
        queue.timer = setTimeout(() => flushBatch(lang, locale), 20);
      }
    });
}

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

  return new Promise<string | null>((resolve) => {
    let queue = batchQueues.get(lang);
    if (!queue) {
      queue = { timer: null, entries: [] };
      batchQueues.set(lang, queue);
    }
    queue.entries.push({ text, isHtml, resolve });
    if (!queue.timer) {
      queue.timer = setTimeout(() => flushBatch(lang, locale), 25);
    }
  });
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

    let active = true;
    setLoading(true);
    void fetchCachedTranslation(text, locale, isHtml).then((resolved) => {
      if (active) {
        if (resolved !== null) {
          setAsyncTranslated({ key: cacheKey, value: resolved });
        }
        setLoading(false);
      }
    });

    return () => {
      active = false;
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
        dangerouslySetInnerHTML={{ __html: sanitizeInlineHtml(resolvedText) }}
      />
    );
  }

  return <span className={className}>{resolvedText}</span>;
}

export default TranslatedText;
