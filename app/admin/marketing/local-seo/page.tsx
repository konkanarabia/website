'use client';

import React, { useEffect, useState } from 'react';
import { CheckSquare, MapPin, MessageSquareReply, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { CopyButton, Panel, SetupBanner, inputCls, primaryBtnCls } from '@/components/marketing/MarketingUI';

interface Office {
  id: string;
  label: string;
  businessName: string;
  streetAddress: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
  phone: string;
  email: string;
  hours: string;
  verifiedOnSite: boolean;
}

interface ChecklistItem {
  id: string;
  category: string;
  label: string;
  completed: boolean;
}

export default function LocalSeoPage() {
  const [offices, setOffices] = useState<Office[]>([]);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [legalNote, setLegalNote] = useState('');
  const [reviewerName, setReviewerName] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [replyLocation, setReplyLocation] = useState('Vashi, Navi Mumbai');
  const [replyDraft, setReplyDraft] = useState('');
  const [replyBusy, setReplyBusy] = useState(false);

  const load = async () => {
    try {
      const res = await fetch('/api/admin/marketing/settings', { cache: 'no-store' });
      const json = await res.json();
      if (json.settings) {
        setOffices(json.settings.offices || []);
        setChecklist(json.settings.gbpChecklist || []);
        setLegalNote(json.settings.legalEntityNote || '');
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleCheck = async (id: string) => {
    const next = checklist.map((c) => (c.id === id ? { ...c, completed: !c.completed } : c));
    setChecklist(next);
    const res = await fetch('/api/admin/marketing/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gbpChecklist: next }),
    });
    if (!res.ok) toast.error('Could not save checklist');
  };

  const generateReply = async (e: React.FormEvent) => {
    e.preventDefault();
    setReplyBusy(true);
    try {
      const res = await fetch('/api/admin/marketing/local-seo/review-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviewerName, rating, reviewText, location: replyLocation }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to draft reply');
      setReplyDraft(json.reply);
      toast.success(`Review reply drafted (${json.model})`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed');
    } finally {
      setReplyBusy(false);
    }
  };

  const completedCount = checklist.filter((c) => c.completed).length;

  return (
    <div className="space-y-6">
      {legalNote ? (
        <SetupBanner title="NAP Consistency Note" message={legalNote} />
      ) : null}

      <Panel title="Verified Office NAP Profiles" subtitle="Keep Name, Address, and Phone identical across Google Business Profile, Justdial, TripAdvisor & directories">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {offices.map((o) => {
            const napText = `${o.businessName}\n${o.streetAddress}, ${o.city}, ${o.region} ${o.postalCode}, ${o.country}\n${o.phone} | ${o.email}\nHours: ${o.hours}`;
            return (
              <div key={o.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-sm flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#A7451F] dark:text-[#D1A054]" />
                      {o.label}
                    </p>
                    <p className="font-semibold text-slate-700 dark:text-slate-200 mt-1">{o.businessName}</p>
                  </div>
                  <CopyButton text={napText} label="Copy NAP" />
                </div>
                <p className="text-slate-600 dark:text-slate-300">
                  {o.streetAddress}, {o.city}, {o.region} {o.postalCode} ({o.country})
                </p>
                <p className="text-slate-500">
                  {o.phone} • {o.hours}
                </p>
              </div>
            );
          })}
        </div>
      </Panel>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Panel
          title={`Google Business Profile Checklist (${completedCount}/${checklist.length})`}
          subtitle="Persisted automatically in MongoDB"
        >
          <ul className="space-y-2.5 text-xs">
            {checklist.map((c) => (
              <li key={c.id}>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={c.completed}
                    onChange={() => toggleCheck(c.id)}
                    className="mt-0.5 rounded border-slate-300"
                  />
                  <span className={c.completed ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-200'}>
                    <strong className="text-[10px] uppercase text-[#A7451F] dark:text-[#D1A054] mr-1.5">
                      {c.category}
                    </strong>
                    {c.label}
                  </span>
                </label>
              </li>
            ))}
          </ul>
          {checklist.length === 0 ? (
            <p className="text-xs text-slate-400 flex items-center gap-2">
              <CheckSquare className="w-4 h-4" /> Configure MONGO_URI to load and persist checklist items.
            </p>
          ) : null}
        </Panel>

        <Panel title="AI Review Response Generator" subtitle="Draft warm, on-brand Google Business Profile replies">
          <form onSubmit={generateReply} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input value={reviewerName} onChange={(e) => setReviewerName(e.target.value)} className={inputCls} placeholder="Guest name (optional)" />
              <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className={inputCls}>
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>
            <input value={replyLocation} onChange={(e) => setReplyLocation(e.target.value)} className={inputCls} placeholder="Office / Division" />
            <textarea required rows={3} value={reviewText} onChange={(e) => setReviewText(e.target.value)} className={inputCls} placeholder="Paste the guest's Google review here…" />
            <button type="submit" disabled={replyBusy} className={primaryBtnCls}>
              <Sparkles className={`w-4 h-4 ${replyBusy ? 'animate-spin' : ''}`} />
              {replyBusy ? 'Drafting…' : 'Draft Review Reply'}
            </button>
          </form>
          {replyDraft ? (
            <div className="mt-4 p-3 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300">
                  <MessageSquareReply className="w-3.5 h-3.5" /> Draft Reply
                </span>
                <CopyButton text={replyDraft} />
              </div>
              <p className="leading-relaxed whitespace-pre-line">{replyDraft}</p>
            </div>
          ) : null}
        </Panel>
      </div>

      <Panel title="Local Landing Page Opportunities" subtitle="Recommended manual pages targeting high-intent regional queries">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {[
            { t: 'Navi Mumbai to Konkan & Malvan Tours', p: '/holidays/konkan-from-navi-mumbai', kw: 'malvan tour package from vashi' },
            { t: 'MOPA Airport Taxi Transfers (PedneCar)', p: '/pednecar/mopa-airport-taxi', kw: 'mopa airport taxi fixed rate' },
            { t: 'Dubai Packages from Mumbai (UAE Desk)', p: '/destinations/dubai-packages-mumbai', kw: 'dubai holiday package from mumbai' },
          ].map((idea) => (
            <div key={idea.p} className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1">
              <p className="font-bold text-sm">{idea.t}</p>
              <p className="font-mono text-[11px] text-slate-500">{idea.p}</p>
              <p className="text-[#A7451F] dark:text-[#D1A054] font-medium">Target: {idea.kw}</p>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
