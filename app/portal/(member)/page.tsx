import Link from 'next/link';
import {
  Bell,
  Bookmark,
  CalendarCheck,
  FileText,
  FolderOpen,
  LifeBuoy,
} from 'lucide-react';
import dbConnect from '@/lib/mongodb';
import Booking from '@/lib/models/Booking';
import SavedItem from '@/lib/models/SavedItem';
import TravelDocument from '@/lib/models/TravelDocument';
import Invoice from '@/lib/models/Invoice';
import PortalNotification from '@/lib/models/PortalNotification';
import SupportTicket from '@/lib/models/SupportTicket';
import { requireCustomerPortalUser } from '@/lib/portal-auth';
import { Button } from '@/components/ui/button';
import { TranslatedText } from '@/components/TranslatedText';

export default async function CustomerDashboardPage() {
  const user = await requireCustomerPortalUser();
  await dbConnect();

  const [bookings, savedCount, docsCount, invoices, unreadNotifs, openTickets] =
    await Promise.all([
      Booking.find({ userId: user.id }).sort({ createdAt: -1 }).limit(5).lean(),
      SavedItem.countDocuments({ userId: user.id }),
      TravelDocument.countDocuments({ userId: user.id }),
      Invoice.find({ userId: user.id }).sort({ issuedAt: -1 }).limit(5).lean(),
      PortalNotification.countDocuments({ userId: user.id, isRead: false }),
      SupportTicket.countDocuments({ userId: user.id, status: { $in: ['open', 'in_progress'] } }),
    ]);

  const cards = [
    { label: 'My Bookings', value: bookings.length, href: '/portal/bookings', icon: CalendarCheck },
    { label: 'Saved Packages', value: savedCount, href: '/portal/saved', icon: Bookmark },
    { label: 'Travel Documents', value: docsCount, href: '/portal/documents', icon: FolderOpen },
    { label: 'Invoices Issued', value: invoices.length, href: '/portal/invoices', icon: FileText },
    { label: 'Unread Alerts', value: unreadNotifs, href: '/portal/notifications', icon: Bell },
    { label: 'Active Tickets', value: openTickets, href: '/portal/tickets', icon: LifeBuoy },
  ];

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
            <TranslatedText text="Traveler Account" />
          </p>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 mt-0.5">
            <TranslatedText text="Welcome back" />, {user.name}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            <TranslatedText text="Track itinerary quotes, upload passport/visa documents, view payment status, and manage support requests." />
          </p>
        </div>
        <Link href="/portal/bookings">
          <Button className="bg-[#004e7c] text-white font-bold rounded-xl">
            <TranslatedText text="Manage Bookings" />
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
              <p className="text-xs font-bold uppercase text-slate-500">
                <TranslatedText text={c.label} />
              </p>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">{c.value}</p>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-[#004e7c]/10 text-[#004e7c] flex items-center justify-center shrink-0">
              <c.icon className="h-5 w-5" />
            </div>
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-serif font-bold text-slate-900">
            <TranslatedText text="Recent Bookings" />
          </h2>
          <Link href="/portal/bookings" className="text-xs font-bold text-[#0066a1] hover:underline">
            <TranslatedText text="View All →" />
          </Link>
        </div>
        {bookings.length === 0 ? (
          <p className="text-sm text-slate-500">
            <TranslatedText text="No bookings logged under your account yet. Start from" />{' '}
            <Link href="/destinations" className="text-[#0066a1] font-semibold underline">
              <TranslatedText text="Holiday Packages" />
            </Link>{' '}
            <TranslatedText text="or create a direct request inside My Bookings." />
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {bookings.map((b: any) => (
              <div key={String(b._id)} className="py-3.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                <div>
                  <span className="font-mono text-xs font-bold text-[#004e7c] mr-2">
                    {b.bookingRef}
                  </span>
                  <span className="font-bold text-slate-900">{b.itemTitle}</span>
                  <p className="text-xs text-slate-500">
                    <TranslatedText text="Start Date:" /> {b.startDate}
                  </p>
                </div>
                <span className="rounded-full bg-amber-50 text-amber-800 border border-amber-200 px-3 py-0.5 text-xs font-bold uppercase">
                  <TranslatedText text={String(b.status).replace('_', ' ')} />
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
