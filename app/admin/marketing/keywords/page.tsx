'use client';

import React, { useEffect, useState } from 'react';
import { Download, Plus, Sparkles, Trash2, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import {
  EmptyState,
  Panel,
  StatusBadge,
  downloadTextFile,
  inputCls,
  primaryBtnCls,
  secondaryBtnCls,
} from '@/components/marketing/MarketingUI';

interface KeywordItem {
  id: string;
  term: string;
  cluster: string;
  intent: string;
  location?: string;
  targetUrl?: string;
  difficultyEstimate: string;
  priority: string;
  status: string;
  source: string;
  currentRankNote?: string;
}

export default function KeywordResearchPage() {
  const [items, setItems] = useState<KeywordItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [seed, setSeed] = useState('Konkan beach resort packages & Goa airport taxi');
  const [location, setLocation] = useState('Navi Mumbai, Malvan, Goa, Dubai');
  const [aiBusy, setAiBusy] = useState(false);
  const [newTerm, setNewTerm] = useState('');
  const [newCluster, setNewCluster] = useState('Goa Fleet / PedneCar');

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/marketing/keywords', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load keywords');
      setItems(json.items || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to load keywords');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const generateKeywords = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiBusy(true);
    try {
      const res = await fetch('/api/admin/marketing/keywords/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seedTopic: seed, location, saveToDb: true }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'AI generation failed');
      toast.success(`Generated ${json.keywords.length} keywords (${json.savedCount} newly saved)`);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'AI generation failed');
    } finally {
      setAiBusy(false);
    }
  };

  const addManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTerm.trim()) return;
    try {
      const res = await fetch('/api/admin/marketing/keywords', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ term: newTerm, cluster: newCluster, location, intent: 'commercial' }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Add failed');
      setNewTerm('');
      toast.success('Keyword added');
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Add failed');
    }
  };

  const remove = async (id: string) => {
    await fetch(`/api/admin/marketing/keywords/${id}`, { method: 'DELETE' });
    load();
  };

  const exportCsv = () => {
    const csv =
      '\uFEFF' +
      [
        'Term,Cluster,Intent,Location,Target URL,Difficulty,Priority,Status,Source,Rank Note',
        ...items.map((k) =>
          [k.term, k.cluster, k.intent, k.location || '', k.targetUrl || '', k.difficultyEstimate, k.priority, k.status, k.source, k.currentRankNote || '']
            .map((v) => `"${String(v).replace(/"/g, '""')}"`)
            .join(','),
        ),
      ].join('\r\n');
    downloadTextFile('konkanarabia-keywords.csv', csv, 'text/csv;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Keyword Research</h2>
          <p className="text-xs text-slate-500">AI-clustered SEO opportunities — never invents fake search volumes.</p>
        </div>
        <button type="button" onClick={exportCsv} className={secondaryBtnCls} disabled={items.length === 0}>
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <Panel title="AI Keyword Cluster Generator (Gemini)">
        <form onSubmit={generateKeywords} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input required value={seed} onChange={(e) => setSeed(e.target.value)} className={`${inputCls} md:col-span-5`} placeholder="Seed topic" />
          <input value={location} onChange={(e) => setLocation(e.target.value)} className={`${inputCls} md:col-span-4`} placeholder="Locations" />
          <button type="submit" disabled={aiBusy} className={`${primaryBtnCls} md:col-span-3`}>
            <Sparkles className={`w-4 h-4 ${aiBusy ? 'animate-spin' : ''}`} />
            {aiBusy ? 'Generating…' : 'Generate 12 Keywords'}
          </button>
        </form>
      </Panel>

      <Panel title="Add Manual Keyword">
        <form onSubmit={addManual} className="flex flex-wrap gap-3">
          <input value={newTerm} onChange={(e) => setNewTerm(e.target.value)} className={`${inputCls} max-w-sm`} placeholder="e.g. mopa airport taxi rate goa" />
          <input value={newCluster} onChange={(e) => setNewCluster(e.target.value)} className={`${inputCls} max-w-[200px]`} placeholder="Cluster" />
          <button type="submit" className={secondaryBtnCls}>
            <Plus className="w-4 h-4" /> Add Keyword
          </button>
        </form>
      </Panel>

      <Panel title={`Tracked Keywords (${items.length})`}>
        {loading ? (
          <div className="h-28 animate-pulse bg-slate-100 dark:bg-slate-800 rounded-lg" />
        ) : items.length === 0 ? (
          <EmptyState icon={TrendingUp} title="No keywords yet" description="Use Gemini AI above or add keywords manually to start building SEO clusters." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-slate-500">
                  <th className="pb-2 pr-3">Keyword</th>
                  <th className="pb-2 pr-3">Cluster</th>
                  <th className="pb-2 pr-3">Intent</th>
                  <th className="pb-2 pr-3">Priority</th>
                  <th className="pb-2 pr-3">Target Path</th>
                  <th className="pb-2 pr-3">Source / Note</th>
                  <th className="pb-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((k) => (
                  <tr key={k.id}>
                    <td className="py-2.5 pr-3 font-semibold">{k.term}</td>
                    <td className="py-2.5 pr-3">{k.cluster}</td>
                    <td className="py-2.5 pr-3 capitalize">{k.intent}</td>
                    <td className="py-2.5 pr-3 uppercase font-bold">{k.priority}</td>
                    <td className="py-2.5 pr-3 font-mono text-[11px] text-slate-500">{k.targetUrl || '—'}</td>
                    <td className="py-2.5 pr-3">
                      <StatusBadge status={k.status} />
                      {k.currentRankNote ? <p className="text-[11px] text-slate-500 mt-0.5">{k.currentRankNote}</p> : null}
                    </td>
                    <td className="py-2.5 text-right">
                      <button type="button" onClick={() => remove(k.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
