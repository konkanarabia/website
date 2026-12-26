'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Save, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Panel, StatusBadge, inputCls, primaryBtnCls } from '@/components/marketing/MarketingUI';

interface Readiness {
  mongodbConfigured: boolean;
  geminiConfigured: boolean;
  geminiModels: string[];
  googleOAuthConfigured: boolean;
  ga4PropertyConfigured: boolean;
  gscSiteConfigured: boolean;
  pageSpeedKeyConfigured: boolean;
  cronSecretConfigured: boolean;
}

export default function MarketingSettingsPage() {
  const [readiness, setReadiness] = useState<Readiness | null>(null);
  const [targetWebsiteUrl, setTargetWebsiteUrl] = useState('https://konkanarabiahospitalitygroup.com');
  const [allowedDomainsText, setAllowedDomainsText] = useState('konkanarabiahospitalitygroup.com');
  const [brandName, setBrandName] = useState('KonkanArabia Hospitality & Holiday Group');
  const [primaryEmail, setPrimaryEmail] = useState('bookings@konkanarabiahospitalitygroup.com');
  const [primaryPhone, setPrimaryPhone] = useState('+91-9370528517');
  const [maxCrawlPages, setMaxCrawlPages] = useState(12);
  const [auditLogs, setAuditLogs] = useState<{ id: string; action: string; resource: string; createdAt: string }[]>([]);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const res = await fetch('/api/admin/marketing/settings', { cache: 'no-store' });
      const json = await res.json();
      if (json.readiness) setReadiness(json.readiness);
      if (json.settings) {
        setTargetWebsiteUrl(json.settings.targetWebsiteUrl || '');
        setAllowedDomainsText((json.settings.allowedAuditDomains || []).join(', '));
        setBrandName(json.settings.brandName || '');
        setPrimaryEmail(json.settings.primaryEmail || '');
        setPrimaryPhone(json.settings.primaryPhone || '');
        setMaxCrawlPages(json.settings.maxCrawlPages || 12);
      }
      setAuditLogs(json.auditLogs || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/marketing/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetWebsiteUrl,
          allowedAuditDomains: allowedDomainsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          brandName,
          primaryEmail,
          primaryPhone,
          maxCrawlPages: Number(maxCrawlPages),
        }),
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Save failed');
      toast.success('Marketing settings saved');
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Panel title="Brand & Read-Only Crawler Configuration" className="lg:col-span-2">
          <form onSubmit={save} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="mkt-brand-name" className="font-semibold block mb-1">Brand Name</label>
                <input id="mkt-brand-name" name="brandName" value={brandName} onChange={(e) => setBrandName(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label htmlFor="mkt-primary-email" className="font-semibold block mb-1">Primary Email</label>
                <input id="mkt-primary-email" name="primaryEmail" type="email" value={primaryEmail} onChange={(e) => setPrimaryEmail(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label htmlFor="mkt-primary-phone" className="font-semibold block mb-1">Primary Phone</label>
                <input id="mkt-primary-phone" name="primaryPhone" value={primaryPhone} onChange={(e) => setPrimaryPhone(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label htmlFor="mkt-max-crawl" className="font-semibold block mb-1">Default Max Crawl Pages (1–25)</label>
                <input id="mkt-max-crawl" name="maxCrawlPages" type="number" min={1} max={25} value={maxCrawlPages} onChange={(e) => setMaxCrawlPages(Number(e.target.value))} className={inputCls} />
              </div>
            </div>
            <div>
              <label htmlFor="mkt-target-url" className="font-semibold block mb-1">Target Public Website URL (Read-Only)</label>
              <input id="mkt-target-url" name="targetWebsiteUrl" type="url" value={targetWebsiteUrl} onChange={(e) => setTargetWebsiteUrl(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label htmlFor="mkt-allowed-domains" className="font-semibold block mb-1">Allowed Audit Domains (comma-separated, SSRF allowlist)</label>
              <input id="mkt-allowed-domains" name="allowedAuditDomains" value={allowedDomainsText} onChange={(e) => setAllowedDomainsText(e.target.value)} className={inputCls} />
            </div>
            <button type="submit" disabled={saving} className={primaryBtnCls}>
              <Save className="w-4 h-4" /> {saving ? 'Saving…' : 'Save Settings'}
            </button>
          </form>
        </Panel>

        <Panel title="Environment & Security Status" subtitle="Keys are never exposed to client code">
          <ul className="space-y-2.5 text-xs">
            {[
              { label: 'MongoDB (MONGO_URI)', ok: readiness?.mongodbConfigured },
              { label: 'Gemini AI (GEMINI_API_KEY)', ok: readiness?.geminiConfigured },
              { label: 'Google OAuth Client', ok: readiness?.googleOAuthConfigured },
              { label: 'GA4 Property ID', ok: readiness?.ga4PropertyConfigured },
              { label: 'Search Console Site URL', ok: readiness?.gscSiteConfigured },
              { label: 'PageSpeed API Key', ok: readiness?.pageSpeedKeyConfigured },
              { label: 'Cron Secret (CRON_SECRET)', ok: readiness?.cronSecretConfigured },
            ].map((row) => (
              <li key={row.label} className="flex items-center justify-between gap-2">
                <span className="text-slate-600 dark:text-slate-300">{row.label}</span>
                <span className={`inline-flex items-center gap-1 text-[11px] font-bold ${row.ok ? 'text-emerald-600' : 'text-slate-400'}`}>
                  <CheckCircle2 className="w-3.5 h-3.5" /> {row.ok ? 'Set' : 'Missing'}
                </span>
              </li>
            ))}
          </ul>
          {readiness?.geminiModels?.length ? (
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">
              <p className="font-semibold flex items-center gap-1 mb-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#A7451F]" /> Gemini Model Fallback Chain
              </p>
              <p className="font-mono break-words">{readiness.geminiModels.join(' → ')}</p>
            </div>
          ) : null}
        </Panel>
      </div>

      <Panel title="Marketing Audit Logs" subtitle="Immutable trail of offers, SEO audits, approvals, exports & settings changes">
        <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          {auditLogs.length === 0 ? (
            <p className="text-slate-500">No entries yet.</p>
          ) : (
            auditLogs.map((l) => (
              <div key={l.id} className="py-2 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <StatusBadge status="completed" />
                  <span className="font-semibold">{l.action}</span>
                  <span className="text-slate-400">{l.resource}</span>
                </div>
                <span className="text-slate-500 tabular-nums">{new Date(l.createdAt).toLocaleString('en-IN')}</span>
              </div>
            ))
          )}
        </div>
      </Panel>
    </div>
  );
}
