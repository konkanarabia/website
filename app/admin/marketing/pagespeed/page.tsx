'use client';

import React, { useEffect, useState } from 'react';
import { Gauge, Play } from 'lucide-react';
import { toast } from 'sonner';
import { ScoreGauge } from '@/components/marketing/Charts';
import { EmptyState, Panel, SetupBanner, inputCls, primaryBtnCls } from '@/components/marketing/MarketingUI';

interface PsiRun {
  id: string;
  url: string;
  strategy: 'mobile' | 'desktop';
  performanceScore: number;
  accessibilityScore: number;
  bestPracticesScore: number;
  seoScore: number;
  coreWebVitals: { lcp: string; cls: string; inp?: string; fcp: string; ttfb?: string; si?: string };
  opportunities: { title: string; displayValue?: string }[];
  fetchedAt: string;
}

export default function PageSpeedInsightsPage() {
  const [runs, setRuns] = useState<PsiRun[]>([]);
  const [selected, setSelected] = useState<PsiRun | null>(null);
  const [url, setUrl] = useState('https://konkanarabiahospitalitygroup.com/');
  const [strategy, setStrategy] = useState<'mobile' | 'desktop'>('mobile');
  const [running, setRunning] = useState(false);
  const [keyConfigured, setKeyConfigured] = useState(false);

  const load = async () => {
    try {
      const res = await fetch('/api/admin/marketing/pagespeed', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Load failed');
      setKeyConfigured(Boolean(json.readiness?.pageSpeedKeyConfigured));
      setRuns(json.items || []);
      if (json.items?.length) setSelected((prev) => prev || json.items[0]);
    } catch {
      // handled gracefully
    }
  };

  useEffect(() => {
    load();
  }, []);

  const runPsi = async (e: React.FormEvent) => {
    e.preventDefault();
    setRunning(true);
    try {
      const res = await fetch('/api/admin/marketing/pagespeed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, strategy }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'PageSpeed API failed');
      toast.success(`PageSpeed complete (${strategy}): Performance ${json.performanceScore}/100`);
      setSelected(json);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'PageSpeed run failed');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      {!keyConfigured ? (
        <SetupBanner
          tone="info"
          title="GOOGLE_PAGESPEED_API_KEY Optional (Recommended)"
          message="PageSpeed Insights calls Google's live Lighthouse API directly. Add GOOGLE_PAGESPEED_API_KEY in .env to avoid strict anonymous rate limits."
        />
      ) : null}

      <Panel title="Run Live PageSpeed Insights Check">
        <form onSubmit={runPsi} className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-[240px]">
            <label className="text-xs font-semibold block mb-1">Public URL</label>
            <input type="url" required value={url} onChange={(e) => setUrl(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className="text-xs font-semibold block mb-1">Strategy</label>
            <select value={strategy} onChange={(e) => setStrategy(e.target.value as 'mobile' | 'desktop')} className={`${inputCls} w-36`}>
              <option value="mobile">Mobile</option>
              <option value="desktop">Desktop</option>
            </select>
          </div>
          <button type="submit" disabled={running} className={primaryBtnCls}>
            <Play className={`w-4 h-4 ${running ? 'animate-pulse' : ''}`} />
            {running ? 'Running Lighthouse…' : 'Analyze URL'}
          </button>
        </form>
      </Panel>

      {!selected ? (
        <Panel>
          <EmptyState icon={Gauge} title="No PageSpeed runs recorded" description="Run a real Mobile or Desktop test above to capture Core Web Vitals (LCP, CLS, INP, FCP)." />
        </Panel>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          <Panel title="History" className="xl:col-span-1">
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {runs.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelected(r)}
                  className={`w-full text-left p-2.5 rounded-lg border text-xs ${
                    selected.id === r.id ? 'border-[#A7451F] bg-[#A7451F]/5' : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <p className="font-bold uppercase">{r.strategy} • {r.performanceScore}/100</p>
                  <p className="text-[11px] text-slate-500 truncate">{r.url}</p>
                </button>
              ))}
            </div>
          </Panel>
          <div className="xl:col-span-3 space-y-6">
            <Panel title={`Lighthouse Scores (${selected.strategy})`} subtitle={selected.url}>
              <div className="flex flex-wrap justify-around gap-6 py-2">
                <ScoreGauge score={selected.performanceScore} label="Performance" />
                <ScoreGauge score={selected.accessibilityScore} label="Accessibility" />
                <ScoreGauge score={selected.bestPracticesScore} label="Best Practices" />
                <ScoreGauge score={selected.seoScore} label="SEO" />
              </div>
            </Panel>
            <Panel title="Core Web Vitals">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 text-center text-xs">
                {[
                  { k: 'LCP', v: selected.coreWebVitals.lcp },
                  { k: 'CLS', v: selected.coreWebVitals.cls },
                  { k: 'INP', v: selected.coreWebVitals.inp || '—' },
                  { k: 'FCP', v: selected.coreWebVitals.fcp },
                  { k: 'TTFB', v: selected.coreWebVitals.ttfb || '—' },
                  { k: 'Speed Index', v: selected.coreWebVitals.si || '—' },
                ].map((m) => (
                  <div key={m.k} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                    <p className="text-slate-500 font-semibold">{m.k}</p>
                    <p className="text-base font-bold mt-1">{m.v}</p>
                  </div>
                ))}
              </div>
            </Panel>
            {selected.opportunities?.length ? (
              <Panel title="Top Opportunities">
                <ul className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {selected.opportunities.map((o, i) => (
                    <li key={i} className="py-2 flex items-center justify-between gap-3">
                      <span className="font-medium">{o.title}</span>
                      <span className="text-amber-700 dark:text-amber-400 font-semibold shrink-0">{o.displayValue}</span>
                    </li>
                  ))}
                </ul>
              </Panel>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
