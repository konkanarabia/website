'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  Bot,
  Calendar,
  CheckCircle2,
  FileText,
  Gauge,
  Globe,
  RefreshCw,
  Search,
  Share2,
  Sparkles,
  Tag,
  TrendingUp,
  Wand2,
} from 'lucide-react';
import { AreaTrendSvg, BarChartSvg, type ChartDatum } from '@/components/marketing/Charts';
import { KpiCard, Panel, SetupBanner, StatusBadge } from '@/components/marketing/MarketingUI';

interface OverviewResponse {
  readiness: {
    mongodbConfigured: boolean;
    geminiConfigured: boolean;
    googleOAuthConfigured: boolean;
    pageSpeedKeyConfigured: boolean;
    targetWebsiteUrl: string;
  };
  dbReady: boolean;
  kpis: {
    totalOffers: number;
    approvedOffers: number;
    draftOffers: number;
    latestHealthScore: number | null;
    totalAudits: number;
    totalRecs: number;
    draftRecs: number;
    approvedRecs: number;
    totalKeywords: number;
    totalBlogs: number;
    approvedBlogs: number;
    totalSocial: number;
    upcomingCalendar: number;
    totalReports: number;
    activeJobs: number;
    connectedIntegrations: number;
  } | null;
  offerStatusBreakdown: ChartDatum[];
  recommendationSeverityBreakdown: ChartDatum[];
  socialPlatformBreakdown: ChartDatum[];
  auditHistory: ChartDatum[];
  integrations: {
    provider: string;
    connected: boolean;
    accountEmail?: string;
    lastSyncedAt?: string;
  }[];
  recentLogs: { id: string; action: string; resource: string; createdAt: string }[];
}

export default function MarketingOverviewPage() {
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/marketing/overview', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load overview');
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading && !data) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="h-28 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-pulse"
          />
        ))}
      </div>
    );
  }

  const k = data?.kpis;
  const r = data?.readiness;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Marketing & SEO Command Center</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Target website (read-only analysis):{' '}
            <span className="font-mono text-xs text-slate-700 dark:text-slate-200">
              {r?.targetWebsiteUrl || 'https://konkanarabiahospitalitygroup.com'}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <Link
            href="/admin/marketing/seo-audit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-[#A7451F] hover:bg-[#8E3A19] text-white shadow-sm"
          >
            <Search className="w-4 h-4" />
            Run SEO Audit
          </Link>
        </div>
      </div>

      {error ? <SetupBanner title="Error Loading Overview" message={error} /> : null}
      {r && !r.mongodbConfigured ? (
        <SetupBanner
          title="MongoDB Not Configured"
          message="Set MONGO_URI in your environment variables to persist offers, audits, blogs, social drafts, keywords, and reports."
        />
      ) : null}
      {r && !r.geminiConfigured ? (
        <SetupBanner
          title="Gemini AI Key Missing"
          message="Set GEMINI_API_KEY in .env to enable AI offer drafts, SEO metadata generation, blog writing, social captions, and review responses. Manual creation works immediately."
          tone="info"
        />
      ) : null}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          label="Latest SEO Health Score"
          value={k?.latestHealthScore !== null && k?.latestHealthScore !== undefined ? `${k.latestHealthScore}/100` : '—'}
          sub={`${k?.totalAudits ?? 0} total read-only audit(s)`}
          icon={Search}
          accent="konkan"
        />
        <KpiCard
          label="Daily Offers"
          value={k?.totalOffers ?? 0}
          sub={`${k?.approvedOffers ?? 0} approved • ${k?.draftOffers ?? 0} drafts`}
          icon={Tag}
          accent="amber"
        />
        <KpiCard
          label="SEO Recommendations"
          value={k?.totalRecs ?? 0}
          sub={`${k?.draftRecs ?? 0} pending draft • ${k?.approvedRecs ?? 0} approved`}
          icon={Wand2}
          accent="sky"
        />
        <KpiCard
          label="Content & Keywords"
          value={(k?.totalBlogs ?? 0) + (k?.totalSocial ?? 0)}
          sub={`${k?.totalBlogs ?? 0} blogs • ${k?.totalSocial ?? 0} social • ${k?.totalKeywords ?? 0} kw`}
          icon={Sparkles}
          accent="emerald"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Panel title="SEO Audit Health Trend" subtitle="Read-only crawl scores stored in MongoDB">
          <AreaTrendSvg data={data?.auditHistory || []} maxFixed={100} />
        </Panel>
        <Panel title="Open SEO Recommendations by Severity" subtitle="All findings remain drafts until manually approved">
          <BarChartSvg data={data?.recommendationSeverityBreakdown || []} />
        </Panel>
        <Panel title="Daily Offers Pipeline" subtitle="Manual approval required before export">
          <BarChartSvg data={data?.offerStatusBreakdown || []} />
        </Panel>
        <Panel title="Social Content by Platform" subtitle="Instagram, Facebook, LinkedIn, X & WhatsApp">
          <BarChartSvg data={data?.socialPlatformBreakdown || []} />
        </Panel>
      </div>

      {/* Quick Actions & Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Panel title="Quick Launch" subtitle="Jump into any marketing module" className="lg:col-span-2">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { href: '/admin/marketing/offers', label: 'Create Daily Offer', icon: Tag },
              { href: '/admin/marketing/blog', label: 'Generate AI Blog', icon: FileText },
              { href: '/admin/marketing/social', label: 'Social Campaign', icon: Share2 },
              { href: '/admin/marketing/keywords', label: 'Keyword Ideas', icon: TrendingUp },
              { href: '/admin/marketing/calendar', label: 'Content Calendar', icon: Calendar },
              { href: '/admin/marketing/pagespeed', label: 'Run PageSpeed', icon: Gauge },
              { href: '/admin/marketing/reports', label: 'Build Report', icon: Activity },
              { href: '/admin/marketing/automation', label: 'Automation Jobs', icon: Bot },
              { href: '/admin/marketing/search-console', label: 'Google OAuth', icon: Globe },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-2.5 p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-[#A7451F] dark:hover:border-[#D1A054] hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-xs font-semibold"
                >
                  <Icon className="w-4 h-4 text-[#A7451F] dark:text-[#D1A054] shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </Panel>

        <Panel title="Integration Readiness" subtitle="Live credential & OAuth status">
          <ul className="space-y-2.5 text-xs">
            {[
              { label: 'MongoDB Database', ok: Boolean(r?.mongodbConfigured) },
              { label: 'Google Gemini AI', ok: Boolean(r?.geminiConfigured) },
              { label: 'Google OAuth Credentials', ok: Boolean(r?.googleOAuthConfigured) },
              {
                label: 'Search Console / GA4 Connected',
                ok: (k?.connectedIntegrations ?? 0) > 0,
              },
              { label: 'PageSpeed API Key', ok: Boolean(r?.pageSpeedKeyConfigured) },
            ].map((row) => (
              <li key={row.label} className="flex items-center justify-between gap-2">
                <span className="text-slate-600 dark:text-slate-300">{row.label}</span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap shrink-0 ${
                    row.ok
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  {row.ok ? 'Ready' : 'Not Connected'}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">
            Zero fabricated analytics: disconnected Google integrations display setup guides instead of mock data.
          </p>
        </Panel>
      </div>

      {/* Recent Audit Activity */}
      <Panel title="Recent Marketing Activity" subtitle="Latest actions recorded in marketing_audit_logs">
        {data?.recentLogs && data.recentLogs.length > 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.recentLogs.map((log) => (
              <div key={log.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <StatusBadge status={log.action.includes('fail') ? 'failed' : 'completed'} />
                  <span className="font-semibold truncate">{log.action}</span>
                  <span className="text-slate-400 truncate hidden sm:inline">{log.resource}</span>
                </div>
                <span className="text-slate-500 shrink-0 tabular-nums">
                  {new Date(log.createdAt).toLocaleString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500">No marketing actions logged yet. Run an SEO audit or create a daily offer to start.</p>
        )}
      </Panel>
    </div>
  );
}
