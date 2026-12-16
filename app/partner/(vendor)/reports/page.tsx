import dbConnect from '@/lib/mongodb';
import PartnerService from '@/lib/models/PartnerService';
import PartnerEnquiry from '@/lib/models/PartnerEnquiry';
import PartnerDocument from '@/lib/models/PartnerDocument';
import { requirePortalRoles } from '@/lib/portal-auth';

export default async function PartnerReportsPage() {
  const user = await requirePortalRoles(['partner', 'admin']);
  await dbConnect();

  const [services, enquiries, docs] = await Promise.all([
    PartnerService.find({ userId: user.id }).lean(),
    PartnerEnquiry.find({ partnerUserId: user.id }).lean(),
    PartnerDocument.find({ userId: user.id }).select('verificationStatus').lean(),
  ]);

  const activeServices = services.filter((s: any) => s.isActive).length;
  const confirmedOrDone = enquiries.filter((e: any) =>
    ['confirmed', 'completed'].includes(e.status),
  ).length;
  const verifiedDocs = docs.filter((d: any) => d.verificationStatus === 'verified').length;

  const metrics = [
    { label: 'Total Listed Services', value: services.length, sub: `${activeServices} currently active` },
    { label: 'Total Enquiries Received', value: enquiries.length, sub: `${confirmedOrDone} confirmed / completed` },
    {
      label: 'Conversion Rate',
      value: enquiries.length > 0 ? `${Math.round((confirmedOrDone / enquiries.length) * 100)}%` : '0%',
      sub: 'Confirmed vs total assigned enquiries',
    },
    { label: 'KYC Verification Readiness', value: `${verifiedDocs} / ${docs.length}`, sub: 'Approved documents' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          Partner Performance Reports
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Real-time operational metrics calculated directly from your services, enquiries, and KYC submissions.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {metrics.map((m) => (
          <div key={m.label} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-1">
            <p className="text-xs font-bold uppercase text-slate-500">{m.label}</p>
            <p className="text-3xl font-black text-[#004e7c]">{m.value}</p>
            <p className="text-xs text-slate-500">{m.sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
