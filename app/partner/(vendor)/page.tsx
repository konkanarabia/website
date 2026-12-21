import Link from 'next/link';
import { BarChart3, Bell, Briefcase, FolderCheck, Inbox } from 'lucide-react';
import dbConnect from '@/lib/mongodb';
import PartnerProfile from '@/lib/models/PartnerProfile';
import PartnerDocument from '@/lib/models/PartnerDocument';
import PartnerService from '@/lib/models/PartnerService';
import PartnerEnquiry from '@/lib/models/PartnerEnquiry';
import PortalNotification from '@/lib/models/PortalNotification';
import { requirePortalRoles } from '@/lib/portal-auth';
import { Button } from '@/components/ui/button';
import { TranslatedText } from '@/components/TranslatedText';

export default async function PartnerDashboardPage() {
  const user = await requirePortalRoles(['partner', 'admin']);
  await dbConnect();

  const [profile, docsCount, servicesCount, enquiriesCount, unreadAlerts] = await Promise.all([
    PartnerProfile.findOne({ userId: user.id }).lean(),
    PartnerDocument.countDocuments({ userId: user.id }),
    PartnerService.countDocuments({ userId: user.id }),
    PartnerEnquiry.countDocuments({ partnerUserId: user.id }),
    PortalNotification.countDocuments({ userId: user.id, isRead: false }),
  ]);

  const cards = [
    { label: 'Active Services', value: servicesCount, href: '/partner/services', icon: Briefcase },
    { label: 'Assigned Enquiries', value: enquiriesCount, href: '/partner/enquiries', icon: Inbox },
    { label: 'KYC Documents', value: docsCount, href: '/partner/documents', icon: FolderCheck },
    { label: 'Unread Alerts', value: unreadAlerts, href: '/partner/notifications', icon: Bell },
    { label: 'Performance Report', value: 'Live', href: '/partner/reports', icon: BarChart3 },
  ];

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
            {(profile as any)?.partnerRef || <TranslatedText text="Partner Desk" />} • <TranslatedText text={(profile as any)?.partnerType || 'Vendor'} />
          </p>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 mt-0.5">
            {(profile as any)?.companyName || user.name}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            <TranslatedText text="Manage service inventory, KYC verification files, and bookings assigned by KonkanArabia Operations." />
          </p>
        </div>
        <Link href="/partner/services">
          <Button className="bg-[#004e7c] text-white font-bold rounded-xl">
            <TranslatedText text="Manage Services" />
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {cards.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="bg-white rounded-2xl border border-slate-200/80 shadow-soft hover:shadow-lift p-5 flex items-center justify-between gap-3 transition-all"
          >
            <div>
              <p className="text-xs font-bold uppercase text-slate-500"><TranslatedText text={c.label} /></p>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
                {typeof c.value === 'string' ? <TranslatedText text={c.value} /> : c.value}
              </p>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-[#004e7c]/10 text-[#004e7c] flex items-center justify-center shrink-0">
              <c.icon className="h-5 w-5" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
