import Link from 'next/link';
import {
  Activity,
  BarChart3,
  Briefcase,
  CreditCard,
  FileCheck,
  Handshake,
  Inbox,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { requireAdmin } from '@/lib/auth';
import { getAdminOverviewMetrics } from '@/app/actions/admin-hub';
import { TranslatedText } from '@/components/TranslatedText';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  await requireAdmin();
  const metrics = await getAdminOverviewMetrics();

  const cards = [
    {
      label: 'Portal Accounts',
      value: metrics.usersCount,
      sub: `${metrics.staffCount} staff / admin accounts`,
      href: '/admin/users',
      icon: Users,
      tone: 'text-blue-700 bg-blue-50',
    },
    {
      label: 'Bookings Managed',
      value: metrics.bookingsCount,
      sub: `₹${metrics.invoicesPaidINR.toLocaleString('en-IN')} collected of ₹${metrics.invoicesTotalINR.toLocaleString('en-IN')}`,
      href: '/admin/bookings',
      icon: CreditCard,
      tone: 'text-emerald-700 bg-emerald-50',
    },
    {
      label: 'Pending Partner Reviews',
      value: metrics.pendingPartnersCount,
      sub: 'Vendor onboarding queue',
      href: '/admin/partners',
      icon: Handshake,
      tone: 'text-amber-700 bg-amber-50',
    },
    {
      label: 'Open Support Tickets',
      value: metrics.openTicketsCount,
      sub: 'Customer CRM queue',
      href: '/admin/partners',
      icon: Inbox,
      tone: 'text-rose-700 bg-rose-50',
    },
  ];

  const shortcuts = [
    { label: 'AI Marketing & SEO Suite', href: '/admin/marketing', icon: Sparkles },
    { label: 'Inventory & Enquiries', href: '/admin', icon: BarChart3 },
    { label: 'Users, Employees & RBAC', href: '/admin/users', icon: ShieldCheck },
    { label: 'Bookings, Invoices & Refunds', href: '/admin/bookings', icon: CreditCard },
    { label: 'Partners & CRM Support', href: '/admin/partners', icon: Handshake },
    { label: 'Careers & Job Applications', href: '/admin/careers', icon: Briefcase },
    { label: 'Team & Board Directory', href: '/admin/team', icon: Users },
    { label: 'CMS, Gallery & Alerts', href: '/admin/cms', icon: FileCheck },
    { label: 'Audit Trail Ledger', href: '/admin/audit-logs', icon: Activity },
    { label: 'Website Settings', href: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900"><TranslatedText text="Executive Control Center" /></h1>
          <p className="text-sm text-gray-500 mt-1">
            <TranslatedText text="Centralized KPIs, cross-portal administration, finance, CRM, and audit logs." />
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin?tab=enquiries"
            className="px-4 py-2 rounded-lg bg-[#004e7c] text-white text-sm font-semibold hover:bg-[#003b5e] transition-colors"
          >
            <TranslatedText text="View Enquiries Inbox" />
          </Link>
          <Link
            href="/admin/audit-logs"
            className="px-4 py-2 rounded-lg bg-white border border-gray-200 text-gray-700 text-sm font-semibold hover:bg-gray-50 transition-colors"
          >
            <TranslatedText text="Audit Logs" />
          </Link>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.label}
              href={c.href}
              className="bg-white rounded-2xl border border-gray-200 p-5 hover:border-blue-300 hover:shadow-sm transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  <TranslatedText text={c.label} />
                </span>
                <span className={`p-2 rounded-lg ${c.tone}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="text-3xl font-black text-gray-900">{c.value}</p>
              <p className="text-xs text-gray-500 mt-1.5">{c.sub}</p>
            </Link>
          );
        })}
      </div>

      <section className="bg-white rounded-2xl border border-gray-200 p-6">
        <h2 className="text-base font-bold text-gray-900 mb-4"><TranslatedText text="Administration Modules" /></h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {shortcuts.map((s) => {
            const Icon = s.icon;
            return (
              <Link
                key={s.href}
                href={s.href}
                className="flex items-center gap-3 p-3.5 rounded-xl border border-gray-200 hover:border-blue-300 hover:bg-blue-50/40 transition-colors"
              >
                <Icon className="h-4 w-4 text-blue-700 shrink-0" />
                <span className="text-sm font-semibold text-gray-800"><TranslatedText text={s.label} /></span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-900"><TranslatedText text="Recent Administrative Activity" /></h2>
          <Link href="/admin/audit-logs" className="text-xs font-semibold text-blue-700 hover:underline">
            <TranslatedText text="View Full Audit Ledger" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-3"><TranslatedText text="Timestamp" /></th>
                <th className="px-5 py-3"><TranslatedText text="Actor" /></th>
                <th className="px-5 py-3"><TranslatedText text="Action" /></th>
                <th className="px-5 py-3"><TranslatedText text="Resource" /></th>
                <th className="px-5 py-3"><TranslatedText text="Summary" /></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {metrics.recentAudits.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-gray-500">
                    <TranslatedText text="No administrative actions recorded yet." />
                  </td>
                </tr>
              ) : (
                metrics.recentAudits.map((log: any) => (
                  <tr key={log._id} className="hover:bg-gray-50/60">
                    <td className="px-5 py-3 text-xs text-gray-500 whitespace-nowrap">
                      {log.createdAt ? new Date(log.createdAt).toLocaleString('en-IN') : '—'}
                    </td>
                    <td className="px-5 py-3 text-xs font-semibold text-gray-700 uppercase">
                      {log.actorRole}
                    </td>
                    <td className="px-5 py-3">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-mono text-xs font-semibold">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs text-gray-600">{log.resourceType}</td>
                    <td className="px-5 py-3 text-xs text-gray-700">{log.summary}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
