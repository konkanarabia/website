'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Download,
  Plus,
  Sparkles,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  CopyButton,
  EmptyState,
  Panel,
  StatusBadge,
  inputCls,
  primaryBtnCls,
  secondaryBtnCls,
} from '@/components/marketing/MarketingUI';

interface OfferItem {
  id: string;
  title: string;
  category: string;
  shortTagline?: string;
  description: string;
  price: number;
  originalPrice?: number;
  currency: 'INR' | 'AED' | 'USD';
  discountPercent?: number;
  validFrom: string;
  validUntil: string;
  terms: string;
  imageUrls: string[];
  targetDestination?: string;
  seoTitle?: string;
  seoDescription?: string;
  socialCaptions?: { instagram?: string; facebook?: string; linkedin?: string; x?: string };
  whatsappMessage?: string;
  posterContent?: {
    headline?: string;
    subheadline?: string;
    highlights?: string[];
    cta?: string;
    footerNote?: string;
  };
  status: 'draft' | 'review' | 'approved' | 'archived';
  scheduledDate?: string;
  aiGenerated: boolean;
  exportCount: number;
}

const CATEGORIES = [
  { id: 'holiday_package', label: 'Holiday Package' },
  { id: 'resort_stay', label: 'Resort Stay' },
  { id: 'pednecar_fleet', label: 'PedneCar Fleet' },
  { id: 'festival_special', label: 'Festival Special' },
  { id: 'honeymoon', label: 'Honeymoon' },
  { id: 'corporate_group', label: 'Corporate / Group' },
  { id: 'dining_coastal', label: 'Coastal Dining' },
  { id: 'visa_service', label: 'Visa Service' },
  { id: 'weekend_getaway', label: 'Weekend Getaway' },
];

const emptyForm = () => {
  const today = new Date().toISOString().slice(0, 10);
  const nextWeek = new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10);
  return {
    title: '',
    category: 'holiday_package',
    shortTagline: '',
    description: '',
    price: 7200,
    currency: 'INR' as 'INR' | 'AED' | 'USD',
    discountPercent: 15,
    validFrom: today,
    validUntil: nextWeek,
    scheduledDate: today,
    targetDestination: 'Goa / Konkan Coast',
    terms: 'Subject to availability. Advance booking required. T&C apply.',
    imageUrlsText: '',
    seoTitle: '',
    seoDescription: '',
    whatsappMessage: '',
    igCaption: '',
    fbCaption: '',
    liCaption: '',
    xCaption: '',
    posterHeadline: '',
    posterSubheadline: '',
    posterHighlights: '',
    posterCta: 'WhatsApp +91-9370528517 to Reserve',
    posterFooter: 'KonkanArabia Hospitality & Holiday Group',
    aiGenerated: false,
  };
};

export default function DailyOffersPage() {
  const [items, setItems] = useState<OfferItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState<OfferItem | null>(null);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ status: statusFilter, limit: '50' });
      if (search.trim()) qs.set('q', search.trim());
      const res = await fetch(`/api/admin/marketing/offers?${qs.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch offers');
      setItems(data.items || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to load offers');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    load();
  }, [load]);

  const handleGenerateAi = async () => {
    setAiBusy(true);
    try {
      const res = await fetch('/api/admin/marketing/offers/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: form.category,
          destination: form.targetDestination,
          priceHint: Number(form.price) || undefined,
          currency: form.currency,
          discountPercent: Number(form.discountPercent) || undefined,
          notes: form.title || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gemini generation failed');
      const g = json.generated;
      setForm((prev) => ({
        ...prev,
        title: g.title || prev.title,
        shortTagline: g.shortTagline || '',
        description: g.description || '',
        terms: g.terms || prev.terms,
        seoTitle: g.seoTitle || '',
        seoDescription: g.seoDescription || '',
        whatsappMessage: g.whatsappMessage || '',
        igCaption: g.socialCaptions?.instagram || '',
        fbCaption: g.socialCaptions?.facebook || '',
        liCaption: g.socialCaptions?.linkedin || '',
        xCaption: g.socialCaptions?.x || '',
        posterHeadline: g.posterContent?.headline || '',
        posterSubheadline: g.posterContent?.subheadline || '',
        posterHighlights: (g.posterContent?.highlights || []).join('\n'),
        posterCta: g.posterContent?.cta || prev.posterCta,
        posterFooter: g.posterContent?.footerNote || prev.posterFooter,
        aiGenerated: true,
      }));
      toast.success(`Offer copy drafted with ${json.model}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'AI generation failed');
    } finally {
      setAiBusy(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/marketing/offers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title,
          category: form.category,
          shortTagline: form.shortTagline,
          description: form.description,
          price: Number(form.price),
          currency: form.currency,
          discountPercent: Number(form.discountPercent) || undefined,
          validFrom: form.validFrom,
          validUntil: form.validUntil,
          scheduledDate: form.scheduledDate || undefined,
          targetDestination: form.targetDestination,
          terms: form.terms,
          imageUrls: form.imageUrlsText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
          seoTitle: form.seoTitle,
          seoDescription: form.seoDescription,
          whatsappMessage: form.whatsappMessage,
          socialCaptions: {
            instagram: form.igCaption,
            facebook: form.fbCaption,
            linkedin: form.liCaption,
            x: form.xCaption,
          },
          posterContent: {
            headline: form.posterHeadline,
            subheadline: form.posterSubheadline,
            highlights: form.posterHighlights
              .split('\n')
              .map((s) => s.trim())
              .filter(Boolean),
            cta: form.posterCta,
            footerNote: form.posterFooter,
          },
          status: 'draft',
          aiGenerated: form.aiGenerated,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Save failed');
      toast.success('Offer saved as draft (not published to live site)');
      setModalOpen(false);
      setForm(emptyForm());
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save offer');
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (id: string, status: OfferItem['status']) => {
    try {
      const res = await fetch(`/api/admin/marketing/offers/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Update failed');
      toast.success(`Offer marked ${status}`);
      if (selected?.id === id) setSelected({ ...selected, status });
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Status update failed');
    }
  };

  const removeOffer = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/marketing/offers/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      toast.success('Offer deleted');
      if (selected?.id === id) setSelected(null);
      load();
    } catch {
      toast.error('Failed to delete offer');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Daily Offers Management</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Stored strictly in <code className="font-mono">marketing_offers</code>. Export approved offers for manual publishing.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`/api/admin/marketing/offers/export?format=json&status=${statusFilter === 'all' ? 'approved' : statusFilter}`}
            className={secondaryBtnCls}
          >
            <Download className="w-4 h-4" /> JSON
          </a>
          <a
            href={`/api/admin/marketing/offers/export?format=csv&status=${statusFilter === 'all' ? 'approved' : statusFilter}`}
            className={secondaryBtnCls}
          >
            <Download className="w-4 h-4" /> CSV
          </a>
          <a
            href={`/api/admin/marketing/offers/export?format=markdown&status=${statusFilter === 'all' ? 'approved' : statusFilter}`}
            className={secondaryBtnCls}
          >
            <Download className="w-4 h-4" /> MD
          </a>
          <button
            type="button"
            onClick={() => {
              setForm(emptyForm());
              setModalOpen(true);
            }}
            className={primaryBtnCls}
          >
            <Plus className="w-4 h-4" /> New Offer
          </button>
        </div>
      </div>

      {/* Filters */}
      <Panel>
        <div className="flex flex-wrap items-center gap-3">
          <input
            id="offers-search"
            name="offers-search"
            aria-label="Search offers"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search offers, destination…"
            className={`${inputCls} max-w-xs`}
          />
          <select
            id="offers-status-filter"
            name="offers-status-filter"
            aria-label="Filter offers by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={`${inputCls} max-w-[170px]`}
          >
            <option value="all">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="review">In Review</option>
            <option value="approved">Approved</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </Panel>

      {/* Offers Table */}
      <Panel title={`Offers (${items.length})`} subtitle="Click an offer row to inspect WhatsApp, social captions & poster copy">
        {loading ? (
          <div className="h-32 animate-pulse bg-slate-100 dark:bg-slate-800 rounded-lg" />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Tag}
            title="No offers found"
            description="Create a daily promotional offer manually or draft one with Google Gemini AI."
            action={
              <button type="button" onClick={() => setModalOpen(true)} className={primaryBtnCls}>
                <Plus className="w-4 h-4" /> Create First Offer
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-500">
                  <th className="pb-2.5 pr-4 font-semibold">Offer</th>
                  <th className="pb-2.5 pr-4 font-semibold">Category</th>
                  <th className="pb-2.5 pr-4 font-semibold">Price</th>
                  <th className="pb-2.5 pr-4 font-semibold">Validity</th>
                  <th className="pb-2.5 pr-4 font-semibold">Status</th>
                  <th className="pb-2.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((o) => (
                  <tr
                    key={o.id}
                    onClick={() => setSelected(o)}
                    className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-sm">{o.title}</p>
                      <p className="text-xs text-slate-500 truncate max-w-xs">
                        {o.targetDestination || o.shortTagline}
                      </p>
                    </td>
                    <td className="py-3 pr-4 text-xs capitalize">{o.category.replace(/_/g, ' ')}</td>
                    <td className="py-3 pr-4 text-xs font-semibold tabular-nums">
                      {o.currency} {o.price.toLocaleString()}
                      {o.discountPercent ? (
                        <span className="ml-1.5 text-emerald-600">-{o.discountPercent}%</span>
                      ) : null}
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-500 tabular-nums">
                      {o.validFrom?.slice(0, 10)} → {o.validUntil?.slice(0, 10)}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="py-3 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center gap-1">
                        {o.status !== 'approved' ? (
                          <button
                            type="button"
                            onClick={() => updateStatus(o.id, 'approved')}
                            className="p-1.5 rounded hover:bg-emerald-50 text-emerald-600"
                            title="Approve for manual export"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        ) : null}
                        {o.status !== 'archived' ? (
                          <button
                            type="button"
                            onClick={() => updateStatus(o.id, 'archived')}
                            className="p-1.5 rounded hover:bg-slate-100 text-slate-500"
                            title="Archive"
                          >
                            <Archive className="w-4 h-4" />
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => removeOffer(o.id)}
                          className="p-1.5 rounded hover:bg-red-50 text-red-500"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {/* Detail Preview Drawer */}
      {selected ? (
        <Panel
          title={selected.title}
          subtitle={`${selected.currency} ${selected.price.toLocaleString()} • Exports: ${selected.exportCount}`}
          action={
            <div className="flex items-center gap-2">
              <StatusBadge status={selected.status} />
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          }
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
            <div className="space-y-3">
              <div>
                <p className="font-bold text-slate-500 uppercase mb-1">Description</p>
                <p className="leading-relaxed whitespace-pre-line">{selected.description}</p>
              </div>
              {selected.seoTitle || selected.seoDescription ? (
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 space-y-1">
                  <p className="font-bold text-slate-500 uppercase">SEO Snippet Draft</p>
                  <p className="text-sm font-semibold text-blue-700 dark:text-blue-400">
                    {selected.seoTitle}
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">{selected.seoDescription}</p>
                </div>
              ) : null}
              {selected.whatsappMessage ? (
                <div className="p-3 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-emerald-800 dark:text-emerald-300 uppercase">
                      WhatsApp Promo
                    </p>
                    <CopyButton text={selected.whatsappMessage} label="Copy WA" />
                  </div>
                  <p className="whitespace-pre-line">{selected.whatsappMessage}</p>
                </div>
              ) : null}
            </div>
            <div className="space-y-3">
              {selected.posterContent?.headline ? (
                <div className="p-4 rounded-xl bg-gradient-to-br from-[#A7451F] to-[#B1843E] text-white space-y-1.5">
                  <p className="text-[10px] uppercase tracking-wider opacity-85">Poster Copy Preview</p>
                  <p className="text-lg font-bold">{selected.posterContent.headline}</p>
                  <p className="text-xs opacity-95">{selected.posterContent.subheadline}</p>
                  {selected.posterContent.highlights?.length ? (
                    <ul className="list-disc pl-4 pt-1 space-y-0.5 text-xs">
                      {selected.posterContent.highlights.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  ) : null}
                  <p className="pt-2 text-xs font-bold">{selected.posterContent.cta}</p>
                  <p className="text-[10px] opacity-80">{selected.posterContent.footerNote}</p>
                </div>
              ) : null}
              {selected.socialCaptions?.instagram ? (
                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-700 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <p className="font-bold uppercase text-slate-500">Instagram Caption</p>
                    <CopyButton text={selected.socialCaptions.instagram} />
                  </div>
                  <p className="whitespace-pre-line">{selected.socialCaptions.instagram}</p>
                </div>
              ) : null}
            </div>
          </div>
        </Panel>
      ) : null}

      {/* Create Modal */}
      {modalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl my-8">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-base font-bold">Create Daily Offer (Draft)</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[78vh] overflow-y-auto">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900">
                <p className="text-xs text-amber-900 dark:text-amber-200">
                  Fill category + destination, then auto-draft copy, SEO, WhatsApp & poster text with Gemini.
                </p>
                <button
                  type="button"
                  disabled={aiBusy}
                  onClick={handleGenerateAi}
                  className={primaryBtnCls}
                >
                  <Sparkles className={`w-4 h-4 ${aiBusy ? 'animate-spin' : ''}`} />
                  {aiBusy ? 'Generating…' : 'Draft with Gemini'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold block mb-1">Offer Title *</label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className={inputCls}
                    placeholder="Weekend Konkan Escape at Devbag"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className={inputCls}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Destination / Division</label>
                  <input
                    value={form.targetDestination}
                    onChange={(e) => setForm({ ...form, targetDestination: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-xs font-semibold block mb-1">Currency</label>
                    <select
                      value={form.currency}
                      onChange={(e) =>
                        setForm({ ...form, currency: e.target.value as 'INR' | 'AED' | 'USD' })
                      }
                      className={inputCls}
                    >
                      <option value="INR">INR</option>
                      <option value="AED">AED</option>
                      <option value="USD">USD</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1">Price *</label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1">Disc %</label>
                    <input
                      type="number"
                      min={0}
                      max={95}
                      value={form.discountPercent}
                      onChange={(e) => setForm({ ...form, discountPercent: Number(e.target.value) })}
                      className={inputCls}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Valid From</label>
                  <input
                    type="date"
                    required
                    value={form.validFrom}
                    onChange={(e) => setForm({ ...form, validFrom: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Valid Until</label>
                  <input
                    type="date"
                    required
                    value={form.validUntil}
                    onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1">Offer Description *</label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold block mb-1">SEO Title Draft</label>
                  <input
                    value={form.seoTitle}
                    onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Schedule Date</label>
                  <input
                    type="date"
                    value={form.scheduledDate}
                    onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1">SEO Meta Description</label>
                <textarea
                  rows={2}
                  value={form.seoDescription}
                  onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1">WhatsApp Promotional Message</label>
                <textarea
                  rows={3}
                  value={form.whatsappMessage}
                  onChange={(e) => setForm({ ...form, whatsappMessage: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1">Terms & Conditions</label>
                <input
                  value={form.terms}
                  onChange={(e) => setForm({ ...form, terms: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setModalOpen(false)} className={secondaryBtnCls}>
                  Cancel
                </button>
                <button type="submit" disabled={saving} className={primaryBtnCls}>
                  {saving ? 'Saving…' : 'Save Draft Offer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
