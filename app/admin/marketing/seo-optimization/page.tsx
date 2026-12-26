'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Download, Sparkles, Wand2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import {
  CopyButton,
  EmptyState,
  Panel,
  SeverityBadge,
  StatusBadge,
  inputCls,
  primaryBtnCls,
  secondaryBtnCls,
} from '@/components/marketing/MarketingUI';

interface RecommendationItem {
  id: string;
  category: string;
  issue: string;
  affectedUrl: string;
  severity: string;
  explanation: string;
  suggestedImprovement: string;
  aiSolution: string;
  optimizedTitleDraft?: string;
  optimizedMetaDraft?: string;
  status: string;
  createdAt: string;
}

export default function SeoOptimizationPage() {
  const [items, setItems] = useState<RecommendationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [aiBusyId, setAiBusyId] = useState<string | null>(null);
  const [manualUrl, setManualUrl] = useState('https://konkanarabiahospitalitygroup.com/');
  const [manualIssue, setManualIssue] = useState('Optimize title & meta description for higher CTR');
  const [manualBusy, setManualBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ status: statusFilter, severity: severityFilter, limit: '60' });
      if (search.trim()) qs.set('q', search.trim());
      const res = await fetch(`/api/admin/marketing/seo/recommendations?${qs.toString()}`, {
        cache: 'no-store',
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load recommendations');
      setItems(json.items || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to load recommendations');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, severityFilter, search]);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/admin/marketing/seo/recommendations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Update failed');
      toast.success(`Recommendation marked ${status.replace(/_/g, ' ')}`);
      load();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const generateFix = async (item: RecommendationItem) => {
    setAiBusyId(item.id);
    try {
      const res = await fetch('/api/admin/marketing/seo/recommendations/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recommendationId: item.id,
          url: item.affectedUrl,
          issue: item.issue,
          context: item.explanation,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'AI fix failed');
      toast.success(`Generated AI solution draft (${json.model})`);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'AI fix failed');
    } finally {
      setAiBusyId(null);
    }
  };

  const generateManualDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setManualBusy(true);
    try {
      const res = await fetch('/api/admin/marketing/seo/recommendations/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: manualUrl, issue: manualIssue, saveAsDraft: true }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'AI draft failed');
      toast.success('Saved new AI metadata draft recommendation');
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'AI draft failed');
    } finally {
      setManualBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight">AI SEO Optimisation</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            All recommendations stay <strong>draft</strong> until manually approved and exported for review.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a href={`/api/admin/marketing/seo/recommendations/export?format=csv&status=${statusFilter === 'all' ? 'approved' : statusFilter}`} className={secondaryBtnCls}>
            <Download className="w-4 h-4" /> CSV
          </a>
          <a href={`/api/admin/marketing/seo/recommendations/export?format=markdown&status=${statusFilter === 'all' ? 'approved' : statusFilter}`} className={secondaryBtnCls}>
            <Download className="w-4 h-4" /> MD
          </a>
        </div>
      </div>

      {/* Quick AI Metadata Optimizer */}
      <Panel title="Generate Custom Metadata Draft" subtitle="Draft an SEO-optimized title & description for any public page URL">
        <form onSubmit={generateManualDraft} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="url"
            required
            value={manualUrl}
            onChange={(e) => setManualUrl(e.target.value)}
            className={`${inputCls} md:col-span-5`}
            placeholder="https://konkanarabiahospitalitygroup.com/destinations"
          />
          <input
            required
            value={manualIssue}
            onChange={(e) => setManualIssue(e.target.value)}
            className={`${inputCls} md:col-span-5`}
            placeholder="Describe what to optimize"
          />
          <button type="submit" disabled={manualBusy} className={`${primaryBtnCls} md:col-span-2`}>
            <Sparkles className={`w-4 h-4 ${manualBusy ? 'animate-spin' : ''}`} />
            {manualBusy ? 'Working…' : 'Draft Fix'}
          </button>
        </form>
      </Panel>

      {/* Filters */}
      <Panel>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search issue or URL…"
            className={`${inputCls} max-w-xs`}
          />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={`${inputCls} max-w-[170px]`}>
            <option value="all">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="approved">Approved</option>
            <option value="implemented_manually">Implemented</option>
            <option value="dismissed">Dismissed</option>
          </select>
          <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)} className={`${inputCls} max-w-[150px]`}>
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </Panel>

      {/* List */}
      <div className="space-y-4">
        {loading ? (
          <div className="h-32 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse" />
        ) : items.length === 0 ? (
          <Panel>
            <EmptyState
              icon={Wand2}
              title="No SEO recommendations yet"
              description="Run a read-only crawl in Website SEO Audit or draft a custom metadata optimization above."
            />
          </Panel>
        ) : (
          items.map((item) => (
            <Panel key={item.id}>
              <div className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <SeverityBadge severity={item.severity} />
                      <StatusBadge status={item.status} />
                      <span className="text-[11px] font-medium uppercase text-slate-400">
                        {item.category}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold">{item.issue}</h3>
                    <p className="font-mono text-xs text-slate-500 break-all">{item.affectedUrl}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={aiBusyId === item.id}
                      onClick={() => generateFix(item)}
                      className={secondaryBtnCls}
                    >
                      <Sparkles className={`w-3.5 h-3.5 ${aiBusyId === item.id ? 'animate-spin' : ''}`} />
                      {aiBusyId === item.id ? 'Drafting…' : 'AI Solution'}
                    </button>
                    {item.status !== 'approved' ? (
                      <button
                        type="button"
                        onClick={() => updateStatus(item.id, 'approved')}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => updateStatus(item.id, 'implemented_manually')}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold bg-teal-600 hover:bg-teal-700 text-white"
                      >
                        Mark Done
                      </button>
                    )}
                    {item.status !== 'dismissed' ? (
                      <button
                        type="button"
                        onClick={() => updateStatus(item.id, 'dismissed')}
                        className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                        title="Dismiss"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    ) : null}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                    <p className="font-bold text-slate-500 uppercase mb-1">Explanation</p>
                    <p>{item.explanation}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                    <p className="font-bold text-slate-500 uppercase mb-1">Suggested Improvement</p>
                    <p>{item.suggestedImprovement}</p>
                  </div>
                </div>

                {item.optimizedTitleDraft || item.optimizedMetaDraft ? (
                  <div className="p-3 rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20 text-xs space-y-1">
                    {item.optimizedTitleDraft ? (
                      <div className="flex items-center justify-between gap-2">
                        <p>
                          <strong>Draft Title:</strong> {item.optimizedTitleDraft}
                        </p>
                        <CopyButton text={item.optimizedTitleDraft} label="Copy" />
                      </div>
                    ) : null}
                    {item.optimizedMetaDraft ? (
                      <div className="flex items-center justify-between gap-2">
                        <p>
                          <strong>Draft Meta:</strong> {item.optimizedMetaDraft}
                        </p>
                        <CopyButton text={item.optimizedMetaDraft} label="Copy" />
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {item.aiSolution ? (
                  <div className="p-3 rounded-lg bg-slate-900 text-slate-100 font-mono text-[11px] whitespace-pre-wrap flex items-start justify-between gap-2">
                    <span>{item.aiSolution}</span>
                    <CopyButton text={item.aiSolution} label="Copy" />
                  </div>
                ) : null}
              </div>
            </Panel>
          ))
        )}
      </div>
    </div>
  );
}
