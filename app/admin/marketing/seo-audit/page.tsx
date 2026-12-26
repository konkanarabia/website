'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Play, Search, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { ScoreGauge } from '@/components/marketing/Charts';
import { EmptyState, Panel, SetupBanner, inputCls, primaryBtnCls } from '@/components/marketing/MarketingUI';

interface CrawledPage {
  url: string;
  statusCode: number;
  title: string;
  titleLength: number;
  metaDescriptionLength: number;
  canonicalUrl: string;
  h1Count: number;
  missingAltCount: number;
  internalLinkCount: number;
  externalLinkCount: number;
  brokenLinks: { url: string; status: number | string }[];
  schemaTypes: string[];
  wordCount: number;
  loadTimeMs: number;
  error?: string;
}

interface AuditItem {
  id: string;
  targetUrl: string;
  pagesCrawled: number;
  healthScore: number;
  recommendationsCreated: number;
  createdAt: string;
  summary: Record<string, number>;
  robotsTxt: { accessible: boolean; hasSitemapDirective: boolean; statusCode?: number };
  sitemapXml: { accessible: boolean; urlCount: number; statusCode?: number };
  pages: CrawledPage[];
}

export default function WebsiteSeoAuditPage() {
  const [audits, setAudits] = useState<AuditItem[]>([]);
  const [selected, setSelected] = useState<AuditItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [maxPages, setMaxPages] = useState(10);
  const [checkBrokenLinks, setCheckBrokenLinks] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/marketing/seo/audit', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load audit history');
      setAudits(json.items || []);
      if (json.items?.length) setSelected((prev) => prev || json.items[0]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to load audits');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const runAudit = async () => {
    setRunning(true);
    try {
      const res = await fetch('/api/admin/marketing/seo/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ maxPages, checkBrokenLinks }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Audit failed');
      toast.success(
        `Crawl complete: ${json.pagesCrawled} pages, score ${json.healthScore}/100, ${json.recommendationsCreated} draft recommendations created.`,
      );
      setSelected(json);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Audit failed');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      <SetupBanner
        tone="info"
        title="Strictly Read-Only Public Crawler"
        message="Only fetches public GET/HEAD responses from allowed KonkanArabia domains (SSRF-protected). Detected issues are stored as draft recommendations and never alter live website pages."
      />

      <Panel title="Run Website SEO Audit" subtitle="Crawls sitemap.xml, robots.txt, titles, metas, headings, alt text, links, canonicals & JSON-LD">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label htmlFor="audit-max-pages" className="text-xs font-semibold block mb-1">Max Pages (1–25)</label>
            <input
              id="audit-max-pages"
              name="maxPages"
              type="number"
              min={1}
              max={25}
              value={maxPages}
              onChange={(e) => setMaxPages(Number(e.target.value))}
              className={`${inputCls} w-28`}
            />
          </div>
          <label htmlFor="audit-broken-links" className="flex items-center gap-2 text-xs font-medium pb-2.5 cursor-pointer">
            <input
              id="audit-broken-links"
              name="checkBrokenLinks"
              type="checkbox"
              checked={checkBrokenLinks}
              onChange={(e) => setCheckBrokenLinks(e.target.checked)}
              className="rounded border-slate-300"
            />
            Check broken links (HEAD, slower)
          </label>
          <button type="button" disabled={running} onClick={runAudit} className={primaryBtnCls}>
            <Play className={`w-4 h-4 ${running ? 'animate-pulse' : ''}`} />
            {running ? 'Crawling Public Site…' : 'Start Read-Only Audit'}
          </button>
        </div>
      </Panel>

      {loading ? (
        <div className="h-40 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse" />
      ) : !selected ? (
        <Panel>
          <EmptyState
            icon={Search}
            title="No SEO audits yet"
            description="Click Start Read-Only Audit to crawl public KonkanArabia pages and generate real technical SEO metrics."
          />
        </Panel>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          <Panel title="Audit History" className="xl:col-span-1">
            <div className="space-y-2 max-h-[540px] overflow-y-auto">
              {audits.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setSelected(a)}
                  className={`w-full text-left p-3 rounded-lg border text-xs transition-colors ${
                    selected.id === a.id
                      ? 'border-[#A7451F] bg-[#A7451F]/5 dark:border-[#D1A054]'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span>Score: {a.healthScore}/100</span>
                    <span className="text-[11px] font-normal text-slate-500">{a.pagesCrawled} pages</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {new Date(a.createdAt).toLocaleString('en-IN')}
                  </p>
                </button>
              ))}
            </div>
          </Panel>

          <div className="xl:col-span-3 space-y-6">
            <Panel title="Audit Summary" subtitle={selected.targetUrl}>
              <div className="flex flex-wrap items-center gap-8">
                <ScoreGauge score={selected.healthScore} label="SEO Health" size={116} />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1 text-xs">
                  {[
                    { label: 'Missing Titles', val: selected.summary.missingTitles },
                    { label: 'Duplicate Titles', val: selected.summary.duplicateTitles },
                    { label: 'Missing Meta Desc', val: selected.summary.missingMetaDescriptions },
                    { label: 'Missing H1', val: selected.summary.missingH1 },
                    { label: 'Missing Alt Imgs', val: selected.summary.missingAltImages },
                    { label: 'Missing Canonical', val: selected.summary.missingCanonical },
                    { label: 'Broken Links', val: selected.summary.brokenLinksCount },
                    { label: 'No JSON-LD Pages', val: selected.summary.missingSchemaPages },
                  ].map((s) => (
                    <div key={s.label} className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                      <p className="text-slate-500 text-[11px]">{s.label}</p>
                      <p className="text-lg font-bold tabular-nums">{s.val ?? 0}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-6 text-xs">
                <span className="inline-flex items-center gap-1.5">
                  {selected.robotsTxt.accessible ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-500" />
                  )}
                  robots.txt ({selected.robotsTxt.hasSitemapDirective ? 'Sitemap linked' : 'No sitemap directive'})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  {selected.sitemapXml.accessible ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-500" />
                  )}
                  sitemap.xml ({selected.sitemapXml.urlCount} URLs)
                </span>
              </div>
            </Panel>

            <Panel title={`Crawled Pages (${selected.pages.length})`}>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-slate-500">
                      <th className="pb-2 pr-3">URL & Title</th>
                      <th className="pb-2 pr-3">HTTP</th>
                      <th className="pb-2 pr-3">Meta</th>
                      <th className="pb-2 pr-3">H1</th>
                      <th className="pb-2 pr-3">Alt Miss</th>
                      <th className="pb-2 pr-3">Schema</th>
                      <th className="pb-2">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {selected.pages.map((p, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 pr-3 max-w-xs">
                          <p className="font-mono text-[11px] truncate text-slate-700 dark:text-slate-200">{p.url}</p>
                          <p className="text-[11px] text-slate-500 truncate">{p.error || p.title || '(missing title)'}</p>
                        </td>
                        <td className="py-2.5 pr-3 tabular-nums">{p.statusCode || 'ERR'}</td>
                        <td className="py-2.5 pr-3 tabular-nums">{p.metaDescriptionLength}c</td>
                        <td className="py-2.5 pr-3 tabular-nums">{p.h1Count}</td>
                        <td className="py-2.5 pr-3 tabular-nums">{p.missingAltCount}</td>
                        <td className="py-2.5 pr-3">{p.schemaTypes.join(', ') || '—'}</td>
                        <td className="py-2.5 tabular-nums">{p.loadTimeMs}ms</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          </div>
        </div>
      )}
    </div>
  );
}
