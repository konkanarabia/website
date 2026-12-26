'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Globe, Link2, RefreshCw, Settings, Unlink } from 'lucide-react';
import { toast } from 'sonner';
import { AreaTrendSvg } from '@/components/marketing/Charts';
import { KpiCard, Panel, SetupBanner, inputCls, primaryBtnCls, secondaryBtnCls } from '@/components/marketing/MarketingUI';

interface GscData {
  siteUrl: string;
  range: { start: string; end: string };
  totals: { clicks: number; impressions: number; ctr: number; position: number };
  daily: { date: string; clicks: number; impressions: number }[];
  queries: { query: string; clicks: number; impressions: number; ctr: number; position: number }[];
  pages: { page: string; clicks: number; impressions: number; ctr: number; position: number }[];
}

export default function SearchConsolePage() {
  const [connected, setConnected] = useState(false);
  const [oauthReady, setOauthReady] = useState(false);
  const [siteUrlInput, setSiteUrlInput] = useState('sc-domain:konkanarabiahospitalitygroup.com');
  const [email, setEmail] = useState<string | undefined>();
  const [data, setData] = useState<GscData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/marketing/integrations/google/search-console?days=28', {
        cache: 'no-store',
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Unable to check Search Console');
      setConnected(Boolean(json.connected));
      setOauthReady(Boolean(json.readiness?.googleOAuthConfigured));
      setEmail(json.integration?.accountEmail);
      if (json.integration?.siteUrl) setSiteUrlInput(json.integration.siteUrl);
      setData(json.data || null);
      if (json.syncError) setError(json.syncError);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch Search Console data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    if (sp.get('oauth_connected') === '1') {
      toast.success('Google OAuth connected successfully!');
      window.history.replaceState({}, '', window.location.pathname);
    } else if (sp.get('oauth_error')) {
      const msg = sp.get('oauth_error') || 'Google OAuth failed';
      setError(msg);
      toast.error(msg);
      window.history.replaceState({}, '', window.location.pathname);
    }
    load();
  }, []);

  const saveSiteUrl = async () => {
    const res = await fetch('/api/admin/marketing/integrations/google/config', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: 'google_search_console', siteUrl: siteUrlInput }),
    });
    if (res.ok) {
      toast.success('Search Console site URL saved');
      load();
    } else toast.error('Failed to save site URL');
  };

  const disconnect = async () => {
    await fetch('/api/admin/marketing/integrations/google/disconnect', { method: 'POST' });
    toast.success('Disconnected Google OAuth');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Google Search Console</h2>
          <p className="text-xs text-slate-500">
            Status: {connected ? `Connected (${email || 'Google OAuth'})` : 'Not Connected'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={load} className={secondaryBtnCls}>
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
          {connected ? (
            <button type="button" onClick={disconnect} className={secondaryBtnCls}>
              <Unlink className="w-4 h-4" /> Disconnect
            </button>
          ) : oauthReady ? (
            <a href="/api/admin/marketing/integrations/google/connect" className={primaryBtnCls}>
              <Link2 className="w-4 h-4" /> Connect Google OAuth
            </a>
          ) : (
            <Link href="/admin/marketing/settings" className={secondaryBtnCls}>
              <Settings className="w-4 h-4" /> Configure Env Keys
            </Link>
          )}
        </div>
      </div>

      {error ? <SetupBanner title="Search Console Error" message={error} /> : null}

      {!connected ? (
        <Panel title="Setup Guide — Connect Google Search Console API">
          <ol className="list-decimal pl-5 space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            <li>Open Google Cloud Console and enable <strong>Google Search Console API</strong>, <strong>Google Analytics Data API</strong>, and <strong>Business Profile APIs</strong> (if eligible).</li>
            <li>Create an <strong>OAuth 2.0 Client ID (Web application)</strong> with authorized redirect URI: <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">/api/admin/marketing/integrations/google/callback</code> (or exact <code className="font-mono">GOOGLE_REDIRECT_URI</code>).</li>
            <li>Set <code className="font-mono">GOOGLE_CLIENT_ID</code>, <code className="font-mono">GOOGLE_CLIENT_SECRET</code>, <code className="font-mono">GOOGLE_REDIRECT_URI</code>, and <code className="font-mono">GOOGLE_GSC_SITE_URL</code> in <code className="font-mono">.env</code>.</li>
            <li>Restart the server and click <strong>Connect Google OAuth</strong>.</li>
          </ol>
          <p className="mt-4 text-xs font-semibold text-amber-700 dark:text-amber-300">
            No fabricated clicks, impressions, or rankings are displayed while disconnected.
          </p>
        </Panel>
      ) : (
        <>
          <Panel title="Verified Property Configuration" subtitle="Must exactly match the verified property string in Google Search Console">
            <div className="space-y-3">
              <div className="flex flex-wrap gap-3">
                <input
                  id="gsc-site-url"
                  name="siteUrl"
                  aria-label="Search Console site URL"
                  value={siteUrlInput}
                  onChange={(e) => setSiteUrlInput(e.target.value)}
                  className={`${inputCls} max-w-md`}
                  placeholder="sc-domain:konkanarabiahospitalitygroup.com"
                />
                <button type="button" onClick={saveSiteUrl} className={primaryBtnCls}>Save & Sync</button>
              </div>
              <div className="flex flex-wrap gap-2 text-[11px]">
                {[
                  'sc-domain:konkanarabiahospitalitygroup.com',
                  'https://konkanarabiahospitalitygroup.com/',
                  'https://www.konkanarabiahospitalitygroup.com/',
                ].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setSiteUrlInput(preset)}
                    className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-mono"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </Panel>

          {data ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <KpiCard label="Total Clicks (28d)" value={data.totals.clicks.toLocaleString()} icon={Globe} accent="konkan" />
                <KpiCard label="Impressions (28d)" value={data.totals.impressions.toLocaleString()} icon={Globe} accent="sky" />
                <KpiCard label="Average CTR" value={`${data.totals.ctr}%`} icon={Globe} accent="emerald" />
                <KpiCard label="Avg Position" value={data.totals.position} icon={Globe} accent="amber" />
              </div>

              <Panel title="Daily Clicks Trend" subtitle={`${data.range.start} → ${data.range.end}`}>
                <AreaTrendSvg data={data.daily.slice(-14).map((d) => ({ label: d.date.slice(5), value: d.clicks }))} />
              </Panel>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Panel title="Top Search Queries">
                  <div className="overflow-x-auto text-xs">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-slate-500">
                          <th className="pb-2">Query</th><th className="pb-2 text-right">Clicks</th><th className="pb-2 text-right">Impr</th><th className="pb-2 text-right">Pos</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {data.queries.map((q) => (
                          <tr key={q.query}><td className="py-2 pr-2 font-medium">{q.query}</td><td className="py-2 text-right tabular-nums">{q.clicks}</td><td className="py-2 text-right tabular-nums">{q.impressions}</td><td className="py-2 text-right tabular-nums">{q.position}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Panel>
                <Panel title="Top Performing Pages">
                  <div className="overflow-x-auto text-xs">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-slate-500">
                          <th className="pb-2">Page</th><th className="pb-2 text-right">Clicks</th><th className="pb-2 text-right">CTR</th><th className="pb-2 text-right">Pos</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {data.pages.map((p) => (
                          <tr key={p.page}><td className="py-2 pr-2 font-mono text-[11px] truncate max-w-[200px]">{p.page}</td><td className="py-2 text-right tabular-nums">{p.clicks}</td><td className="py-2 text-right tabular-nums">{p.ctr}%</td><td className="py-2 text-right tabular-nums">{p.position}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Panel>
              </div>
            </>
          ) : null}
        </>
      )}
    </div>
  );
}
