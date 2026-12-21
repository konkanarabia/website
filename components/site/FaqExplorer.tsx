'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ENTRIES } from '@/lib/corporate-data';
import { TranslatedText } from '@/components/TranslatedText';

export default function FaqExplorer() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ENTRIES[0]?.id ?? null);

  return (
    <div className="space-y-3">
      {FAQ_ENTRIES.map((faq) => {
        const isOpen = openId === faq.id;
        return (
          <div
            key={faq.id}
            className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden transition-all"
          >
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : faq.id)}
              aria-expanded={isOpen}
              className="w-full px-6 py-5 text-left flex items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors"
            >
              <div className="space-y-1">
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full">
                  <TranslatedText text={faq.category} />
                </span>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 pr-4">
                  <TranslatedText text={faq.question} />
                </h3>
              </div>
              <ChevronDown
                className={`h-5 w-5 text-[#004e7c] shrink-0 mt-1 transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-6 pb-6 pt-1 text-slate-600 text-sm sm:text-base leading-relaxed border-t border-slate-100">
                <TranslatedText text={faq.answer} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
