'use client';

import React, { useMemo, useState } from 'react';
import { Code2, Download } from 'lucide-react';
import { CopyButton, Panel, downloadTextFile, inputCls, secondaryBtnCls } from '@/components/marketing/MarketingUI';
import {
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildLocalBusinessSchema,
  buildOfferSchema,
  buildResortSchema,
} from '@/lib/marketing/schema-builders';
import { DEFAULT_OFFICES } from '@/lib/marketing/constants';

type SchemaKind = 'local_business' | 'resort' | 'offer' | 'faq' | 'article' | 'breadcrumb';

export default function SchemaMarkupPage() {
  const [kind, setKind] = useState<SchemaKind>('local_business');
  const [officeId, setOfficeId] = useState(DEFAULT_OFFICES[0].id);
  const [title, setTitle] = useState('Konkan Coastal Escape — 3D/2N Devbag Resort');
  const [description, setDescription] = useState('Beachside stay in Malvan with authentic Malvani meals and sightseeing assistance.');
  const [price, setPrice] = useState(7200);
  const [currency, setCurrency] = useState<'INR' | 'AED' | 'USD'>('INR');
  const [faqText, setFaqText] = useState(
    'Where is KonkanArabia HQ located? | Office S-144, Haware Fantasia Business Park, Sector 30A, Vashi, Navi Mumbai 400703.\nDoes PedneCar provide MOPA airport transfers? | Yes, 24/7 fixed-rate tourist taxis across North and South Goa.',
  );

  const schemaJson = useMemo(() => {
    let obj: Record<string, unknown>;
    if (kind === 'local_business') {
      const office = DEFAULT_OFFICES.find((o) => o.id === officeId) || DEFAULT_OFFICES[0];
      obj = buildLocalBusinessSchema(office);
    } else if (kind === 'resort') {
      obj = buildResortSchema({
        name: title,
        description,
        streetAddress: 'Devbag Sangam Beach',
        city: 'Malvan',
        region: 'Maharashtra',
        phone: '+91-9370528517',
      });
    } else if (kind === 'offer') {
      obj = buildOfferSchema({
        title,
        description,
        price,
        currency,
        validFrom: new Date().toISOString().slice(0, 10),
        validUntil: new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10),
      });
    } else if (kind === 'faq') {
      const items = faqText
        .split('\n')
        .map((line) => line.split('|'))
        .filter((parts) => parts.length >= 2)
        .map(([q, ...a]) => ({ question: q.trim(), answer: a.join('|').trim() }));
      obj = buildFaqSchema(items);
    } else if (kind === 'article') {
      obj = buildArticleSchema({
        title,
        description,
        slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      });
    } else {
      obj = buildBreadcrumbSchema([
        { name: 'Home', url: '/' },
        { name: 'Destinations', url: '/destinations' },
        { name: title, url: '/destinations' },
      ]);
    }
    return JSON.stringify(obj, null, 2).replace(/</g, '\\u003c');
  }, [kind, officeId, title, description, price, currency, faqText]);

  const scriptWrapped = `<script type="application/ld+json">\n${schemaJson}\n</script>`;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight">Schema Markup Generator</h2>
        <p className="text-xs text-slate-500">Generate XSS-safe Schema.org JSON-LD snippets for manual review & deployment.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Panel title="Configure Structured Data">
          <div className="space-y-4 text-xs">
            <div>
              <label htmlFor="schema-kind" className="font-semibold block mb-1">Schema Type</label>
              <select id="schema-kind" name="schemaKind" value={kind} onChange={(e) => setKind(e.target.value as SchemaKind)} className={inputCls}>
                <option value="local_business">LocalBusiness / TravelAgency / PedneCar</option>
                <option value="resort">Resort / LodgingBusiness</option>
                <option value="offer">Offer / Holiday Package</option>
                <option value="faq">FAQPage</option>
                <option value="article">Article / BlogPosting</option>
                <option value="breadcrumb">BreadcrumbList</option>
              </select>
            </div>

            {kind === 'local_business' ? (
              <div>
                <label htmlFor="schema-office" className="font-semibold block mb-1">Select Verified Office</label>
                <select id="schema-office" name="officeId" value={officeId} onChange={(e) => setOfficeId(e.target.value)} className={inputCls}>
                  {DEFAULT_OFFICES.map((o) => (
                    <option key={o.id} value={o.id}>{o.label} — {o.city}</option>
                  ))}
                </select>
              </div>
            ) : kind === 'faq' ? (
              <div>
                <label className="font-semibold block mb-1">FAQs (one per line: Question | Answer)</label>
                <textarea rows={6} value={faqText} onChange={(e) => setFaqText(e.target.value)} className={inputCls} />
              </div>
            ) : (
              <>
                <div>
                  <label className="font-semibold block mb-1">Name / Title</label>
                  <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Description</label>
                  <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className={inputCls} />
                </div>
                {kind === 'offer' ? (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold block mb-1">Price</label>
                      <input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} className={inputCls} />
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">Currency</label>
                      <select value={currency} onChange={(e) => setCurrency(e.target.value as 'INR' | 'AED' | 'USD')} className={inputCls}>
                        <option value="INR">INR</option>
                        <option value="AED">AED</option>
                        <option value="USD">USD</option>
                      </select>
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </div>
        </Panel>

        <Panel
          title="JSON-LD Output"
          subtitle="Valid script-tag snippet ready for manual insertion"
          action={
            <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
              <CopyButton text={scriptWrapped} label="Copy Script" />
              <button
                type="button"
                onClick={() => downloadTextFile(`konkanarabia-${kind}.json`, schemaJson, 'application/ld+json')}
                className={secondaryBtnCls}
              >
                <Download className="w-3.5 h-3.5" /> JSON
              </button>
            </div>
          }
        >
          <div className="rounded-lg bg-slate-950 text-emerald-300 p-4 overflow-x-auto font-mono text-[11px] leading-relaxed">
            <div className="flex items-center gap-1.5 text-slate-400 mb-2">
              <Code2 className="w-3.5 h-3.5" /> application/ld+json
            </div>
            <pre className="whitespace-pre-wrap break-words">{schemaJson}</pre>
          </div>
        </Panel>
      </div>
    </div>
  );
}
