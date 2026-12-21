import Link from 'next/link';
import { Activity } from 'lucide-react';
import { requireAdmin } from '@/lib/auth';
import { getAuditLogsAdmin } from '@/app/actions/admin-hub';
import { TranslatedText } from '@/components/TranslatedText';

export const dynamic = 'force-dynamic';

export default async function AdminAuditLogsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; action?: string }>;
}) {
  await requireAdmin();
  const resolved = await searchParams;
  const q = (resolved.q || '').trim().toLowerCase();
  const actionFilter = (resolved.action || '').trim().toUpperCase();

  const logs: any[] = await getAuditLogsAdmin(150);
  const distinctActions: string[] = Array.from(
    new Set<string>(logs.map((l) => String(l.action || ''))),
  ).filter(Boolean);

  const filtered = logs.filter((l: any) => {
    if (actionFilter && String(l.action || '').toUpperCase() !== actionFilter) {
      return false;
    }
    if (!q) return true;
    return [l.action, l.actorRole, l.actorEmail, l.resourceType, l.resourceId, l.summary]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q));
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Activity className="h-6 w-6 text-blue-700" />
            <TranslatedText text="Security & Administrative Audit Logs" />
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            <TranslatedText text="Immutable trail of administrative mutations, RBAC changes, financial updates, and partner reviews." />
          </p>
        </div>
        <Link
          href="/admin/overview"
          className="px-4 py-2 rounded-lg border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          <TranslatedText text="Back to Overview" />
        </Link>
      </div>

      <form method="GET" className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-wrap gap-3">
        <input
          type="search"
          name="q"
          defaultValue={resolved.q || ''}
          placeholder="Search actor, resource, action, summary..."
          className="flex-1 min-w-[220px] rounded-lg border border-gray-200 px-3 py-2 text-sm"
        />
        <select
          name="action"
          defaultValue={actionFilter}
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm bg-white"
        >
          <option value="">All Actions</option>
          {distinctActions.map((act) => (
            <option key={act} value={act}>
              {act}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-[#004e7c] text-white text-sm font-semibold hover:bg-[#003b5e]"
        >
          <TranslatedText text="Filter Logs" />
        </button>
        {(q || actionFilter) && (
          <Link
            href="/admin/audit-logs"
            className="px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50"
          >
            <TranslatedText text="Reset" />
          </Link>
        )}
      </form>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-3"><TranslatedText text="Timestamp" /></th>
                <th className="px-5 py-3"><TranslatedText text="Actor Role" /></th>
                <th className="px-5 py-3"><TranslatedText text="Action" /></th>
                <th className="px-5 py-3"><TranslatedText text="Resource" /></th>
                <th className="px-5 py-3"><TranslatedText text="Summary" /></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-gray-500">
                    <TranslatedText text="No matching audit records found." />
                  </td>
                </tr>
              ) : (
                filtered.map((log: any) => (
                  <tr key={log._id} className="hover:bg-gray-50/60">
                    <td className="px-5 py-3 text-xs text-gray-500 whitespace-nowrap">
                      {log.createdAt ? new Date(log.createdAt).toLocaleString('en-IN') : '—'}
                    </td>
                    <td className="px-5 py-3 text-xs font-semibold text-gray-700">
                      <span className="uppercase">{log.actorRole}</span>
                      {log.actorEmail ? (
                        <span className="block text-[11px] font-normal text-gray-500">
                          {log.actorEmail}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-5 py-3">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-mono text-xs font-semibold">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs text-gray-600">
                      {log.resourceType}
                      {log.resourceId ? (
                        <span className="block font-mono text-[11px] text-gray-400">
                          {log.resourceId}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-5 py-3 text-xs text-gray-700">{log.summary}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
