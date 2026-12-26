'use client';

import React, { useEffect, useState } from 'react';
import { Bot, Play, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { Panel, SetupBanner, StatusBadge, secondaryBtnCls } from '@/components/marketing/MarketingUI';

interface JobItem {
  id: string;
  jobType: string;
  name: string;
  description: string;
  enabled: boolean;
  cronSchedule: string;
  nextRunHint?: string;
  lastRunAt?: string;
  lastStatus?: string;
}

interface LogItem {
  id: string;
  jobId: string;
  jobName: string;
  status: string;
  attempt: number;
  summary: string;
  errorMessage?: string;
  durationMs?: number;
  triggeredBy: string;
  startedAt: string;
}

export default function AutomationPage() {
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [runningId, setRunningId] = useState<string | null>(null);
  const [cronConfigured, setCronConfigured] = useState(false);

  const load = async () => {
    try {
      const res = await fetch('/api/admin/marketing/automation', { cache: 'no-store' });
      const json = await res.json();
      if (res.ok) {
        setJobs(json.jobs || []);
        setLogs(json.logs || []);
        setCronConfigured(Boolean(json.readiness?.cronSecretConfigured));
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleEnabled = async (job: JobItem) => {
    const res = await fetch(`/api/admin/marketing/automation/${job.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: !job.enabled }),
    });
    if (res.ok) {
      toast.success(`${job.name} ${!job.enabled ? 'enabled' : 'disabled'}`);
      load();
    }
  };

  const runNow = async (jobId: string, retry = false) => {
    setRunningId(jobId);
    try {
      const res = await fetch(`/api/admin/marketing/automation/${jobId}/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ retry }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Run failed');
      toast.success(json.summary || 'Job finished');
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Run failed');
      load();
    } finally {
      setRunningId(null);
    }
  };

  return (
    <div className="space-y-6">
      <SetupBanner
        tone="info"
        title="Draft-Only Safe Automation"
        message={`All automation jobs only create read-only audits, reports, reminders, or draft content inside marketing_* collections. Trigger externally via POST /api/admin/marketing/automation/cron with Bearer CRON_SECRET (${cronConfigured ? 'configured' : 'not yet set in .env'}).`}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {jobs.map((job) => (
          <Panel
            key={job.id}
            title={job.name}
            subtitle={`Schedule: ${job.cronSchedule} (${job.nextRunHint || 'custom'})`}
            action={
              <button
                type="button"
                onClick={() => toggleEnabled(job)}
                className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                  job.enabled
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {job.enabled ? 'Enabled' : 'Disabled'}
              </button>
            }
          >
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
              {job.description}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                {job.lastStatus ? <StatusBadge status={job.lastStatus} /> : <span className="text-slate-400">Never run</span>}
                {job.lastRunAt ? (
                  <span className="text-slate-500">{new Date(job.lastRunAt).toLocaleString('en-IN')}</span>
                ) : null}
              </div>
              <button
                type="button"
                disabled={runningId === job.id}
                onClick={() => runNow(job.id)}
                className={secondaryBtnCls}
              >
                <Play className={`w-3.5 h-3.5 ${runningId === job.id ? 'animate-pulse' : ''}`} />
                {runningId === job.id ? 'Running…' : 'Run Now'}
              </button>
            </div>
          </Panel>
        ))}
      </div>

      <Panel title="Execution History & Failure Logs" subtitle="Latest 40 runs">
        {logs.length === 0 ? (
          <p className="text-xs text-slate-500 flex items-center gap-2">
            <Bot className="w-4 h-4" /> No automation executions recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto text-xs">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-slate-500">
                  <th className="pb-2 pr-3">Job</th>
                  <th className="pb-2 pr-3">Status</th>
                  <th className="pb-2 pr-3">Summary</th>
                  <th className="pb-2 pr-3">Time</th>
                  <th className="pb-2 text-right">Retry</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2.5 pr-3 font-semibold">{l.jobName}</td>
                    <td className="py-2.5 pr-3"><StatusBadge status={l.status} /></td>
                    <td className="py-2.5 pr-3 max-w-md">{l.errorMessage || l.summary}</td>
                    <td className="py-2.5 pr-3 tabular-nums text-slate-500">
                      {new Date(l.startedAt).toLocaleString('en-IN')}
                      {l.durationMs ? ` (${l.durationMs}ms)` : ''}
                    </td>
                    <td className="py-2.5 text-right">
                      {l.status === 'failed' ? (
                        <button type="button" onClick={() => runNow(l.jobId, true)} className="inline-flex items-center gap-1 text-xs text-[#A7451F] font-semibold hover:underline">
                          <RotateCcw className="w-3 h-3" /> Retry
                        </button>
                      ) : null}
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
