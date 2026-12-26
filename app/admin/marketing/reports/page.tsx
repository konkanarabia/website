'use client';

import React, { useEffect, useState } from 'react';
import { Download, FileText, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState, Panel, downloadTextFile, inputCls, primaryBtnCls, secondaryBtnCls } from '@/components/marketing/MarketingUI';

interface ReportItem {
  id: string;
  title: string;
  reportType: string;
  periodStart: string;
  periodEnd: string;
  metrics: {
    totalOffers: number;
    approvedOffers: number;
    draftOffers: number;
    latestHealthScore: number | null;
    totalAudits: number;
    openRecommendations: number;
    totalKeywords: number;
    totalBlogPosts: number;
    totalSocialPosts: number;
    connectedIntegrations: number;
  };
  executiveSummary: string;
  highlights: string[];
  actionItems: string[];
  aiGenerated: boolean;
  createdAt: string;
}

export default function MarketingReportsPage() {
  const [items, setItems] = useState<ReportItem[]>([]);
  const [reportType, setReportType] = useState<'weekly_seo' | 'monthly_marketing' | 'executive_snapshot' | 'offer_summary'>('weekly_seo');
  const [useAiSummary, setUseAiSummary] = useState(false);
  const [generating, setGenerating] = useState(false);

  const load = async () => {
    try {
      const res = await fetch('/api/admin/marketing/reports', { cache: 'no-store' });
      const json = await res.json();
      if (res.ok) setItems(json.items || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    load();
  }, []);

  const generate = async () => {
    setGenerating(true);
    try {
      const res = await fetch('/api/admin/marketing/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reportType, useAiSummary }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Report generation failed');
      toast.success('Marketing report generated from real DB metrics');
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed');
    } finally {
      setGenerating(false);
    }
  };

  const remove = async (id: string) => {
    await fetch(`/api/admin/marketing/reports/${id}`, { method: 'DELETE' });
    load();
  };

  const exportMd = (r: ReportItem) => {
    const md = [
      `# ${r.title}`,
      `Period: ${r.periodStart.slice(0, 10)} → ${r.periodEnd.slice(0, 10)}`,
      '',
      `## Executive Summary`,
      r.executiveSummary,
      '',
      `## Highlights`,
      ...r.highlights.map((h) => `- ${h}`),
      '',
      `## Next Action Items`,
      ...r.actionItems.map((a) => `- ${a}`),
    ].join('\n');
    downloadTextFile(`${r.reportType}-${r.createdAt.slice(0, 10)}.md`, md, 'text/markdown;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      <Panel title="Generate Marketing Report" subtitle="Compiles live database metrics with optional Gemini executive summary">
        <div className="flex flex-wrap items-center gap-4">
          <select value={reportType} onChange={(e) => setReportType(e.target.value as typeof reportType)} className={`${inputCls} max-w-[240px]`}>
            <option value="weekly_seo">Weekly SEO Report</option>
            <option value="monthly_marketing">Monthly Marketing Report</option>
            <option value="executive_snapshot">Executive Snapshot</option>
            <option value="offer_summary">Daily Offers Summary</option>
          </select>
          <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input type="checkbox" checked={useAiSummary} onChange={(e) => setUseAiSummary(e.target.checked)} className="rounded border-slate-300" />
            Enhance narrative with Gemini AI
          </label>
          <button type="button" disabled={generating} onClick={generate} className={primaryBtnCls}>
            <Plus className="w-4 h-4" />
            {generating ? 'Generating…' : 'Generate Report'}
          </button>
        </div>
      </Panel>

      {items.length === 0 ? (
        <Panel>
          <EmptyState icon={FileText} title="No reports generated yet" description="Create your first Weekly SEO or Monthly Marketing snapshot above." />
        </Panel>
      ) : (
        <div className="space-y-4">
          {items.map((r) => (
            <Panel
              key={r.id}
              title={r.title}
              subtitle={`${r.periodStart.slice(0, 10)} → ${r.periodEnd.slice(0, 10)}${r.aiGenerated ? ' • AI Narrative' : ' • Deterministic'}`}
              action={
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => exportMd(r)} className={secondaryBtnCls}>
                    <Download className="w-3.5 h-3.5" /> MD
                  </button>
                  <button type="button" onClick={() => remove(r.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              }
            >
              <div className="space-y-3 text-xs">
                <p className="leading-relaxed">{r.executiveSummary}</p>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                    <p className="text-slate-500">SEO Score</p>
                    <p className="font-bold text-base">{r.metrics.latestHealthScore ?? '—'}</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                    <p className="text-slate-500">Offers</p>
                    <p className="font-bold text-base">{r.metrics.totalOffers}</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                    <p className="text-slate-500">Open Recs</p>
                    <p className="font-bold text-base">{r.metrics.openRecommendations}</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                    <p className="text-slate-500">Blogs/Social</p>
                    <p className="font-bold text-base">{r.metrics.totalBlogPosts}/{r.metrics.totalSocialPosts}</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                    <p className="text-slate-500">Keywords</p>
                    <p className="font-bold text-base">{r.metrics.totalKeywords}</p>
                  </div>
                </div>
              </div>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
