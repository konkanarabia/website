'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { BarChart3, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { AreaTrendSvg, BarChartSvg } from '@/components/marketing/Charts';
import { KpiCard, Panel, SetupBanner, inputCls, primaryBtnCls, secondaryBtnCls } from '@/components/marketing/MarketingUI';

interface Ga4Data {
  propertyId: string;
  totals: { sessions: number; users: number; pageViews: number; organicSessions: number };
  daily: { date: string; sessions: number; users: number; pageViews: number }[];
  topPages: { pagePath: string; pageViews: number; sessions: number; bounceRate: number }[];
  channels: { channel: string; sessions: number; users: number }[];
}

export default function AnalyticsGa4Page() {
  const [connected, setConnected] = useState(false);
  const [propertyId, setPropertyId] = useState('');
  const [data, setData] = useState<Ga4Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/marketing/integrations/google/analytics?days=28', {
        cache: 'no-store',
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load GA4');
      setConnected(Boolean(json.connected));
      if (json.integration?.propertyId) setPropertyId(json.integration.propertyId);
      setData(json.data || null);
      if (json.syncError) setError(json.syncError);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch GA4 data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const saveProp = async () => {
    const res = await fetch('/api/admin/marketing/integrations/google/config', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: 'google_analytics_4', propertyId }),
    });
    if (res.ok) {
      toast.success('GA4 Property ID saved');
      load();
    } else toast.error('Failed to save property ID');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Google Analytics 4</h2>
          <p className="text-xs text-slate-500">Status: {connected ? 'Connected' : 'Not Connected'}</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={load} className={secondaryBtnCls}>
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
          {!connected ? (
            <Link href="/admin/marketing/search-console" className={primaryBtnCls}>
              Open Google OAuth Setup
            </Link>
          ) : null}
        </div>
      </div>

      {error ? <SetupBanner title="GA4 Error" message={error} /> : null}

      {!connected ? (
        <Panel title="GA4 Not Connected">
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Connect Google OAuth from the Search Console page and set your numeric GA4 Property ID (or <code className="font-mono">GOOGLE_GA4_PROPERTY_ID</code> in <code className="font-mono">.env</code>). No mock organic traffic metrics are shown.
          </p>
        </Panel>
      ) : (
        <>
          <Panel title="GA4 Property ID" subtitle="Numeric Property ID from analytics.google.com → Admin → Property Settings (for G-K09V6901MT)">
            <div className="flex flex-wrap gap-3">
              <input
                id="ga4-property-id"
                name="propertyId"
                aria-label="GA4 Property ID"
                value={propertyId}
                onChange={(e) => setPropertyId(e.target.value)}
                className={`${inputCls} max-w-xs`}
                placeholder="e.g. 412345678"
              />
              <button type="button" onClick={saveProp} className={primaryBtnCls}>Save & Sync</button>
            </div>
          </Panel>

          {data ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <KpiCard label="Sessions (28d)" value={data.totals.sessions.toLocaleString()} icon={BarChart3} accent="konkan" />
                <KpiCard label="Organic Sessions" value={data.totals.organicSessions.toLocaleString()} icon={BarChart3} accent="emerald" />
                <KpiCard label="Total Users" value={data.totals.users.toLocaleString()} icon={BarChart3} accent="sky" />
                <KpiCard label="Page Views" value={data.totals.pageViews.toLocaleString()} icon={BarChart3} accent="amber" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Panel title="Daily Sessions">
                  <AreaTrendSvg data={data.daily.slice(-14).map((d) => ({ label: d.date.slice(4), value: d.sessions }))} />
                </Panel>
                <Panel title="Traffic Channels">
                  <BarChartSvg data={data.channels.slice(0, 6).map((c) => ({ label: c.channel, value: c.sessions }))} />
                </Panel>
              </div>

              <Panel title="Top Performing Pages">
                <div className="overflow-x-auto text-xs">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-slate-500">
                        <th className="pb-2">Page Path</th><th className="pb-2 text-right">Views</th><th className="pb-2 text-right">Sessions</th><th className="pb-2 text-right">Bounce %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {data.topPages.map((p) => (
                        <tr key={p.pagePath}><td className="py-2 font-mono text-[11px]">{p.pagePath}</td><td className="py-2 text-right tabular-nums">{p.pageViews}</td><td className="py-2 text-right tabular-nums">{p.sessions}</td><td className="py-2 text-right tabular-nums">{p.bounceRate}%</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            </>
          ) : null}
        </>
      )}
    </div>
  );
}
