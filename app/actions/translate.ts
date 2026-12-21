'use server';

import crypto from 'crypto';
import { lookupStaticTranslation } from '@/lib/translations';
import { loadLanguagePack } from '@/lib/i18n/pack-loader';
import { getLanguageCode, getLanguageName } from '@/lib/i18n-config';
import { geminiGenerateText } from '@/lib/gemini-generate';
import dbConnect from '@/lib/mongodb';
import Translation from '@/lib/models/Translation';
import Destination from '@/lib/models/Destination';
import Hospitality from '@/lib/models/Hospitality';
import Restaurant from '@/lib/models/Restaurant';
import EventModel from '@/lib/models/Event';
import Vehicle from '@/lib/models/Vehicle';
import Visa from '@/lib/models/Visa';
import { requireAdmin } from '@/lib/auth';
import { sanitizeRichHtml } from '@/lib/sanitize';

function hashText(text: string): string {
  return crypto.createHash('sha256').update(text).digest('hex');
}

/**
 * Translates a given text (plain text or HTML) using static dictionaries and MongoDB database cache.
 * Never calls Gemini on public visitor requests, avoiding rate-limit exhaustion and API abuse.
 */
export async function translateTextAction(
  text: string,
  locale: string,
  options?: { html?: boolean },
): Promise<{ success: boolean; text?: string; error?: string }> {
  const result = await translateTextInner(text, locale);
  if (options?.html && result.success && typeof result.text === 'string') {
    return { ...result, text: sanitizeRichHtml(result.text) };
  }
  return result;
}

async function translateTextInner(
  text: string,
  locale: string,
): Promise<{ success: boolean; text?: string; error?: string }> {
  try {
    if (typeof text !== 'string' || typeof locale !== 'string' || text.length > 20000) {
      return { success: false, error: 'Invalid input' };
    }
    if (!text.trim()) {
      return { success: true, text };
    }

    const lang = getLanguageCode(locale);
    const targetLanguage = getLanguageName(locale);

    if (!targetLanguage || targetLanguage === 'English' || lang === 'en') {
      return { success: true, text };
    }

    // 1. Static Dictionary & Lazy Pack Lookup
    await loadLanguagePack(lang);
    const staticText = lookupStaticTranslation(text, lang);
    if (staticText) {
      return { success: true, text: staticText };
    }

    // 2. Database Cache Lookup
    const hash = hashText(text);
    await dbConnect();

    const cachedEntry = await Translation.findOne({ hash, locale: lang }).lean<{
      translatedText?: string;
    } | null>();
    if (cachedEntry?.translatedText) {
      return { success: true, text: cachedEntry.translatedText };
    }

    // 3. Fallback: return the original English text
    return { success: true, text };
  } catch (error: unknown) {
    console.error('Translation error:', error);
    return { success: false, error: 'Translation failed' };
  }
}

/**
 * Batched translation lookup for public visitor requests (static packs + single MongoDB $in query).
 * Never calls Gemini on public traffic.
 */
export async function translateTextsBatchAction(
  texts: string[],
  locale: string,
  htmlTexts?: string[],
): Promise<{ success: boolean; map?: Record<string, string>; error?: string }> {
  try {
    if (!Array.isArray(texts) || typeof locale !== 'string') {
      return { success: false, error: 'Invalid input' };
    }
    const lang = getLanguageCode(locale);
    const targetLanguage = getLanguageName(locale);
    if (!targetLanguage || targetLanguage === 'English' || lang === 'en') {
      return { success: true, map: {} };
    }

    const htmlSet = new Set(Array.isArray(htmlTexts) ? htmlTexts : []);
    const unique = Array.from(
      new Set(
        texts
          .filter((t): t is string => typeof t === 'string' && t.trim().length > 0 && t.length <= 20000)
          .slice(0, 120),
      ),
    );
    if (unique.length === 0) return { success: true, map: {} };

    await loadLanguagePack(lang);
    const map: Record<string, string> = {};
    const misses: Array<{ text: string; hash: string }> = [];

    for (const text of unique) {
      const staticText = lookupStaticTranslation(text, lang);
      if (staticText !== null) {
        map[text] = htmlSet.has(text) ? sanitizeRichHtml(staticText) : staticText;
      } else {
        misses.push({ text, hash: hashText(text) });
      }
    }

    if (misses.length > 0) {
      await dbConnect();
      const cached = await Translation.find(
        { locale: lang, hash: { $in: misses.map((m) => m.hash) } },
        'hash translatedText',
      ).lean<Array<{ hash: string; translatedText?: string }>>();

      const byHash = new Map<string, string>();
      for (const row of cached) {
        if (row.hash && row.translatedText) byHash.set(row.hash, row.translatedText);
      }
      for (const miss of misses) {
        const hit = byHash.get(miss.hash);
        if (hit) map[miss.text] = htmlSet.has(miss.text) ? sanitizeRichHtml(hit) : hit;
      }
    }

    return { success: true, map };
  } catch (error: unknown) {
    console.error('Batched translation error:', error);
    return { success: false, error: 'Translation failed' };
  }
}

/**
 * Returns total and per-locale statistics for cached MongoDB translations.
 */
export async function getTranslationStats() {
  await requireAdmin();
  try {
    await dbConnect();
    const [count, grouped] = await Promise.all([
      Translation.countDocuments(),
      Translation.aggregate<{ _id: string; count: number }>([
        { $group: { _id: '$locale', count: { $sum: 1 } } },
      ]),
    ]);
    const byLocale: Record<string, number> = {};
    for (const row of grouped) {
      if (row._id) byLocale[row._id] = row.count;
    }
    return { success: true, count, byLocale };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load translation stats';
    return { success: false, error: message, count: 0, byLocale: {} as Record<string, number> };
  }
}

/**
 * Collects missing catalog texts from MongoDB and seeds translated entries for one target locale
 * using Gemini in small bounded batches so administrators can populate the Translation cache.
 */
export async function seedCatalogTranslations(
  locale: string,
  maxItems = 30,
): Promise<{
  success: boolean;
  translated: number;
  remaining: number;
  error?: string;
}> {
  await requireAdmin();
  const lang = getLanguageCode(locale);
  const targetLanguage = getLanguageName(locale);
  if (!targetLanguage || lang === 'en') {
    return { success: false, translated: 0, remaining: 0, error: 'Choose a non-English language.' };
  }

  const limit = Math.max(1, Math.min(40, Math.floor(maxItems)));

  try {
    await dbConnect();
    const [destinations, hospitality, restaurants, events, vehicles, visas] = await Promise.all([
      Destination.find({}, 'name description details duration bestTime').lean<Array<Record<string, unknown>>>(),
      Hospitality.find({}, 'name description details badge location').lean<Array<Record<string, unknown>>>(),
      Restaurant.find({}, 'name description details badge location').lean<Array<Record<string, unknown>>>(),
      EventModel.find({}, 'name description details').lean<Array<Record<string, unknown>>>(),
      Vehicle.find({}, 'name description details').lean<Array<Record<string, unknown>>>(),
      Visa.find({}, 'name description details').lean<Array<Record<string, unknown>>>(),
    ]);

    const pool = new Set<string>();
    const addField = (val: unknown) => {
      if (typeof val !== 'string') return;
      const trimmed = val.trim();
      if (trimmed.length >= 2 && trimmed.length <= 2000) pool.add(trimmed);
    };

    for (const doc of [...destinations, ...hospitality, ...restaurants, ...events, ...vehicles, ...visas]) {
      for (const key of ['name', 'description', 'details', 'duration', 'bestTime', 'badge', 'location']) {
        addField(doc[key]);
      }
    }

    await loadLanguagePack(lang);
    const candidates = [...pool].filter((text) => lookupStaticTranslation(text, lang) === null);
    if (candidates.length === 0) {
      return { success: true, translated: 0, remaining: 0 };
    }

    const hashes = candidates.map(hashText);
    const existing = await Translation.find({ locale: lang, hash: { $in: hashes } }, 'hash').lean<
      Array<{ hash: string }>
    >();
    const existingHashes = new Set(existing.map((e) => e.hash));
    const missing = candidates.filter((text) => !existingHashes.has(hashText(text)));

    if (missing.length === 0) {
      return { success: true, translated: 0, remaining: 0 };
    }

    const selected = missing.slice(0, limit);
    let translatedCount = 0;

    for (let i = 0; i < selected.length; i += 10) {
      const batch = selected.slice(i, i + 10);
      const prompt = [
        `Translate each English string in the JSON array below into ${targetLanguage} (${lang}).`,
        'Keep brand names (KonkanArabia, PedneCar, Konkan Swad, Malvan, Goa, Dubai, UAE) accurate.',
        'Preserve any HTML tags if present. Return strictly a JSON array of strings with the exact same length and order.',
        JSON.stringify(batch),
      ].join('\n');

      const aiRes = await geminiGenerateText(prompt, {
        responseMimeType: 'application/json',
        timeoutMs: 25000,
      });
      if (!aiRes.ok) {
        return {
          success: false,
          translated: translatedCount,
          remaining: Math.max(0, missing.length - translatedCount),
          error: aiRes.error,
        };
      }

      const raw = aiRes.text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed) || parsed.length !== batch.length) {
        return {
          success: false,
          translated: translatedCount,
          remaining: Math.max(0, missing.length - translatedCount),
          error: 'Translation model returned an unexpected format.',
        };
      }

      const ops = batch
        .map((originalText, idx) => {
          const translatedText = typeof parsed[idx] === 'string' ? parsed[idx].trim() : '';
          if (!translatedText) return null;
          return {
            updateOne: {
              filter: { hash: hashText(originalText), locale: lang },
              update: {
                $set: {
                  hash: hashText(originalText),
                  originalText,
                  locale: lang,
                  translatedText,
                },
              },
              upsert: true,
            },
          };
        })
        .filter((op): op is NonNullable<typeof op> => op !== null);

      if (ops.length > 0) {
        await Translation.bulkWrite(ops);
        translatedCount += ops.length;
      }
    }

    return {
      success: true,
      translated: translatedCount,
      remaining: Math.max(0, missing.length - translatedCount),
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to seed translations';
    console.error('Seed translation error:', error);
    return { success: false, translated: 0, remaining: 0, error: message };
  }
}

/**
 * Clears the translation database cache.
 */
export async function clearTranslationCache() {
  await requireAdmin();
  try {
    await dbConnect();
    await Translation.deleteMany({});
    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to clear cache';
    return { success: false, error: message };
  }
}
