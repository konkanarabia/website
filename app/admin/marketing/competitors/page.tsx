'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Sparkles, Trash2, Users2 } from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState, Panel, inputCls, primaryBtnCls, secondaryBtnCls } from '@/components/marketing/MarketingUI';

interface CompetitorItem {
  id: string;
  name: string;
  url: string;
  focusArea: string;
  lastSnapshot?: {
    statusCode: number;
    title: string;
    metaDescription: string;
    schemaTypes: string[];
    wordCount: number;
    error?: string;
  };
  aiComparison?: {
    strengths: string[];
    gaps: string[];
    contentOpportunities: string[];
    recommendedActions: string[];
  };
}

export default function CompetitorsPage() {
  const [items, setItems] = useState<CompetitorItem[]>([]);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [focusArea, setFocusArea] = useState('Konkan & Goa Tour Packages');
  const [adding, setAdding] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async () => {
    try {
      const res = await fetch('/api/admin/marketing/competitors', { cache: 'no-store' });
      const json = await res.json();
      if (res.ok) setItems(json.items || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    load();
  }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdding(true);
    try {
      const res = await fetch('/api/admin/marketing/competitors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, url, focusArea, fetchNow: true }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to add competitor');
      setName('');
      setUrl('');
      toast.success('Competitor snapshot saved');
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed');
    } finally {
      setAdding(false);
    }
  };

  const analyze = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/marketing/competitors/${id}/analyze`, { method: 'POST' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Analysis failed');
      toast.success(`AI comparison updated (${json.model})`);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (id: string) => {
    await fetch(`/api/admin/marketing/competitors/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-6">
      <Panel title="Add Public Competitor (Read-Only Snapshot)" subtitle="Compares homepage title, meta, H1s, schema & content depth safely">
        <form onSubmit={add} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input required value={name} onChange={(e) => setName(e.target.value)} className={`${inputCls} md:col-span-3`} placeholder="Competitor name" />
          <input type="url" required value={url} onChange={(e) => setUrl(e.target.value)} className={`${inputCls} md:col-span-4`} placeholder="https://example-tours.com" />
          <input value={focusArea} onChange={(e) => setFocusArea(e.target.value)} className={`${inputCls} md:col-span-3`} placeholder="Focus area" />
          <button type="submit" disabled={adding} className={`${primaryBtnCls} md:col-span-2`}>
            <Plus className="w-4 h-4" /> {adding ? 'Fetching…' : 'Add'}
          </button>
        </form>
      </Panel>

      {items.length === 0 ? (
        <Panel>
          <EmptyState icon={Users2} title="No competitors tracked" description="Add any public hospitality or Goa/Dubai tour competitor URL to compare on-page SEO signals." />
        </Panel>
      ) : (
        <div className="space-y-4">
          {items.map((c) => (
            <Panel
              key={c.id}
              title={c.name}
              subtitle={`${c.url} • ${c.focusArea}`}
              action={
                <div className="flex items-center gap-2">
                  <button type="button" disabled={busyId === c.id} onClick={() => analyze(c.id)} className={secondaryBtnCls}>
                    <Sparkles className={`w-3.5 h-3.5 ${busyId === c.id ? 'animate-spin' : ''}`} />
                    {busyId === c.id ? 'Analyzing…' : 'AI SWOT & Gaps'}
                  </button>
                  <button type="button" onClick={() => remove(c.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              }
            >
              <div className="space-y-4 text-xs">
                {c.lastSnapshot ? (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                    <div className="md:col-span-2">
                      <p className="text-slate-500 font-bold uppercase text-[10px]">Title & Meta</p>
                      <p className="font-semibold mt-0.5">{c.lastSnapshot.error || c.lastSnapshot.title || '—'}</p>
                      <p className="text-slate-500 mt-0.5">{c.lastSnapshot.metaDescription}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 font-bold uppercase text-[10px]">Schema Types</p>
                      <p className="mt-0.5">{c.lastSnapshot.schemaTypes?.join(', ') || 'None'}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 font-bold uppercase text-[10px]">Content Depth</p>
                      <p className="font-bold text-sm mt-0.5">{c.lastSnapshot.wordCount} words</p>
                    </div>
                  </div>
                ) : null}

                {c.aiComparison ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                    {[
                      { h: 'Strengths', list: c.aiComparison.strengths },
                      { h: 'SEO Gaps', list: c.aiComparison.gaps },
                      { h: 'Content Opportunities', list: c.aiComparison.contentOpportunities },
                      { h: 'Recommended Actions', list: c.aiComparison.recommendedActions },
                    ].map((col) => (
                      <div key={col.h} className="p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                        <p className="font-bold uppercase text-[10px] text-[#A7451F] dark:text-[#D1A054] mb-1.5">{col.h}</p>
                        <ul className="list-disc pl-4 space-y-1">
                          {(col.list || []).map((line, i) => (
                            <li key={i}>{line}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
