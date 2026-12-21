'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Globe,
  RefreshCw,
  Trash2,
  Loader2,
  Database,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import {
  getTranslationStats,
  clearTranslationCache,
  seedCatalogTranslations,
} from '@/app/actions/translate';
import { SUPPORTED_LOCALES } from '@/lib/i18n-config';
import { TRANSLATIONS } from '@/lib/translations';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';
import { toast } from 'sonner';

const TARGET_LOCALES = SUPPORTED_LOCALES.filter((l) => l.lang !== 'en');

export default function TranslationsAdminPage() {
  const tr = useTranslate();
  const [stats, setStats] = useState<{ count: number; byLocale: Record<string, number> } | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [selectedLocale, setSelectedLocale] = useState<string>(TARGET_LOCALES[0].code);
  const [seeding, setSeeding] = useState(false);
  const [runMessage, setRunMessage] = useState('');

  const loadStats = useCallback(async () => {
    try {
      const res = await getTranslationStats();
      if (res.success) {
        setStats({ count: res.count, byLocale: res.byLocale || {} });
      } else {
        toast.error(`${tr('Failed to load translation stats:')} ${res.error}`);
      }
    } catch {
      toast.error(tr('Failed to load translation stats. Please log in again.'));
    }
    setLoadingStats(false);
  }, [tr]);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  const fetchStats = () => {
    setLoadingStats(true);
    void loadStats();
  };

  const handleSeed = async () => {
    setSeeding(true);
    setRunMessage('');
    try {
      const res = await seedCatalogTranslations(selectedLocale, 30);
      if (res.success) {
        const msg =
          res.translated === 0 && res.remaining === 0
            ? `All catalog strings are already cached for ${selectedLocale}.`
            : `Cached ${res.translated} new strings for ${selectedLocale}. ${res.remaining} remaining.`;
        setRunMessage(msg);
        toast.success(msg);
        fetchStats();
      } else {
        const msg = res.error || 'Seeding failed';
        setRunMessage(`Error: ${msg} (saved ${res.translated}, ${res.remaining} remaining)`);
        toast.error(msg);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unexpected error';
      toast.error(msg);
      setRunMessage(`Error: ${msg}`);
    } finally {
      setSeeding(false);
    }
  };

  const handleClearCache = async () => {
    if (!confirm(tr('Clear the entire MongoDB translation cache? Static dictionary translations stay active.'))) {
      return;
    }

    try {
      const res = await clearTranslationCache();
      if (res.success) {
        toast.success(tr('Translation cache cleared successfully.'));
        setRunMessage(tr('Translations cleared.'));
        fetchStats();
      } else {
        toast.error(`${tr('Failed to clear translations:')} ${res.error}`);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : tr('Error');
      toast.error(`${tr('Error:')} ${msg}`);
    }
  };

  const staticKeyCount = Object.keys(TRANSLATIONS.en || {}).length;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
          <Globe className="w-8 h-8 text-[#004e7c]" />
          <TranslatedText text="Translation & Multi-Language Manager" />
        </h1>
        <p className="text-gray-500 mt-1">
          {staticKeyCount} <TranslatedText text="static dictionary keys per language across 9 locales (including RTL Arabic & Hebrew), plus MongoDB catalog cache." />
        </p>
      </div>

      {/* Stats and Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
          <div className="flex items-center">
            <div className="bg-blue-100 p-4 rounded-full mr-5 text-[#004e7c]">
              <Database className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wide"><TranslatedText text="Total Cached Entries" /></p>
              <h2 className="text-3xl font-black text-gray-800">
                {loadingStats ? (
                  <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                ) : (
                  stats?.count ?? 0
                )}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={fetchStats}
            disabled={loadingStats}
            className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 hover:bg-gray-100 rounded-lg transition-colors"
            title={tr('Refresh stats')}
            aria-label={tr('Refresh translation stats')}
          >
            <RefreshCw className={`w-5 h-5 ${loadingStats ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between col-span-1 md:col-span-2 gap-4">
          <div>
            <h3 className="font-bold text-gray-800 text-lg"><TranslatedText text="Seed Dynamic Catalog Cache (Gemini)" /></h3>
            <p className="text-sm text-gray-500 mt-1">
              <TranslatedText text="Pre-translate up to 30 uncached database catalog strings per click into MongoDB so public visitors load translations instantly without live AI calls." />
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="seed-locale-select" className="sr-only">
              Target language
            </label>
            <select
              id="seed-locale-select"
              name="locale"
              value={selectedLocale}
              onChange={(e) => setSelectedLocale(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-800"
            >
              {TARGET_LOCALES.map((loc) => (
                <option key={loc.code} value={loc.code}>
                  {loc.name} ({loc.shortLabel}{loc.dir === 'rtl' ? ' · RTL' : ''})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleSeed}
              disabled={seeding}
              className="bg-[#004e7c] hover:bg-[#003b5e] disabled:opacity-60 text-white px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2 text-sm"
            >
              {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span><TranslatedText text={seeding ? 'Translating...' : 'Seed Next 30'} /></span>
            </button>
            <button
              type="button"
              onClick={handleClearCache}
              className="ml-auto bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2 text-sm"
            >
              <Trash2 className="w-4 h-4" />
              <span><TranslatedText text="Clear Cache" /></span>
            </button>
          </div>
        </div>
      </div>

      {/* Per-language Breakdown */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {TARGET_LOCALES.map((loc) => (
          <div key={loc.code} className="bg-white rounded-xl border border-gray-200 p-4 space-y-1">
            <div className="flex items-center justify-between text-xs font-bold uppercase text-gray-500">
              <span>{loc.shortLabel}</span>
              {loc.dir === 'rtl' && (
                <span className="rounded bg-blue-50 text-[#004e7c] px-1.5 py-0.5 text-[10px]">RTL</span>
              )}
            </div>
            <p className="font-semibold text-gray-800 text-sm">{loc.name}</p>
            <p className="text-xs text-gray-500">
              <TranslatedText text="Cached DB entries:" /> <strong className="text-gray-900">{stats?.byLocale?.[loc.lang] ?? 0}</strong>
            </p>
          </div>
        ))}
      </div>

      {/* Runner Feedback Section */}
      {runMessage && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
          <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-500" />
            <TranslatedText text="Task Status" />
          </h3>
          <p className="text-gray-600 text-sm bg-gray-50 border border-gray-100 rounded-lg p-4 font-medium leading-relaxed">
            {runMessage}
          </p>
        </div>
      )}

      {/* Guide Card */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-6 shadow-sm">
        <h3 className="font-bold text-blue-900 text-lg"><TranslatedText text="How it works" /></h3>
        <ul className="mt-3 space-y-2.5 text-blue-800 text-sm">
          <li className="flex items-start gap-2.5">
            <span className="font-bold text-blue-600 shrink-0">1.</span>
            <span>
              <strong><TranslatedText text="Instant Static Lookup:" /></strong>{' '}
              <TranslatedText text="Navigation, footer, portal labels, and core UI strings resolve synchronously on the client with zero server calls." />
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="font-bold text-blue-600 shrink-0">2.</span>
            <span>
              <strong><TranslatedText text="MongoDB Cache:" /></strong>{' '}
              <TranslatedText text="Dynamic tour, hotel, vehicle, visa, event, and restaurant copy is looked up in MongoDB after admin seeding via Gemini above." />
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="font-bold text-blue-600 shrink-0">3.</span>
            <span>
              <strong><TranslatedText text="RTL & Lang Sync:" /></strong>{' '}
              <TranslatedText text="Switching to Arabic (ar-AE) or Hebrew (he-IL) automatically updates document language and right-to-left layout direction." />
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}
