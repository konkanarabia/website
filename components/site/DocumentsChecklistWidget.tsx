'use client';

import { useState } from 'react';
import { CheckSquare, Square, FileCheck2 } from 'lucide-react';

const CHECKLIST_GROUPS = {
  international: [
    {
      section: 'Identity & Immigration',
      items: [
        'Original Passport valid for at least 6 months beyond your return date (with minimum 2 blank pages)',
        'Printed e-Visa / UAE Tourist Visa / Schengen Stamp copy + confirmation page',
        'Two recent passport-size photographs on matte white background (recommended backup)',
        'Government photo ID (Aadhaar / Driving License for airport terminal entry in India)',
      ],
    },
    {
      section: 'Bookings, Flights & Insurance',
      items: [
        'Confirmed round-trip air tickets & hotel reservation vouchers with lead guest name matching passport',
        'Travel medical & baggage insurance certificate covering the entire travel window',
        'PedneCar or local airport transfer confirmation & chauffeur dispatch helpline (+91 86258 07465 / +971 55 599 5260)',
        'Foreign currency card / international Forex cash & international roaming enabled',
      ],
    },
  ],
  domestic: [
    {
      section: 'Government Identification & Permits',
      items: [
        'Valid original Government Photo ID (Aadhaar, Passport, Voter ID, or Driving License) for every adult traveler',
        'PedneCar Goa vehicle charter booking reference for MOPA / Dabolim airport pickup',
        'For infant/child travel: school ID or birth certificate copy for domestic flights & resorts',
      ],
    },
    {
      section: 'Resort & Coastal Essentials',
      items: [
        'Printed or digital hotel / resort voucher (e.g., Siddhivinayak Devbag, La Casa Royale Goa)',
        'Weather-appropriate coastal attire, reef-safe sunscreen & personal medications',
        'UPI / Digital payment readiness & offline contact save for Vashi HQ (+91-9370528517)',
      ],
    },
  ],
};

export default function DocumentsChecklistWidget() {
  const [mode, setMode] = useState<'international' | 'domestic'>('international');
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const groups = CHECKLIST_GROUPS[mode];
  const totalCount = groups.reduce((acc, g) => acc + g.items.length, 0);
  const checkedCount = groups.reduce(
    (acc, g) => acc + g.items.filter((i) => checked[i]).length,
    0,
  );

  const toggleItem = (item: string) => {
    setChecked((prev) => ({ ...prev, [item]: !prev[item] }));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode('international')}
            className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
              mode === 'international'
                ? 'bg-[#004e7c] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            International Trips (UAE / Europe / Asia)
          </button>
          <button
            type="button"
            onClick={() => setMode('domestic')}
            className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
              mode === 'domestic'
                ? 'bg-[#004e7c] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Domestic India (Konkan / Goa / India)
          </button>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 border border-amber-200 px-4 py-1.5 text-xs font-bold text-amber-900">
          <FileCheck2 className="h-4 w-4 text-amber-700" />
          <span>
            {checkedCount} / {totalCount} Items Prepared
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {groups.map((group) => (
          <div
            key={group.section}
            className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-4"
          >
            <h3 className="text-lg font-serif font-bold text-slate-900 border-b border-slate-100 pb-3">
              {group.section}
            </h3>
            <ul className="space-y-3">
              {group.items.map((item) => {
                const isDone = Boolean(checked[item]);
                return (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() => toggleItem(item)}
                      className="w-full text-left flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                    >
                      {isDone ? (
                        <CheckSquare className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="h-5 w-5 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <span
                        className={`text-sm leading-relaxed ${
                          isDone ? 'line-through text-slate-400' : 'text-slate-700 font-medium'
                        }`}
                      >
                        {item}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
