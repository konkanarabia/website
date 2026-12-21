import dbConnect from '@/lib/mongodb';
import Booking from '@/lib/models/Booking';
import { requireCustomerPortalUser } from '@/lib/portal-auth';
import CustomerBookingsClient from '@/components/portal/CustomerBookingsClient';
import { TranslatedText } from '@/components/TranslatedText';

export default async function CustomerBookingsPage() {
  const user = await requireCustomerPortalUser();
  await dbConnect();
  const bookings = await Booking.find({ userId: user.id })
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          <TranslatedText text="My Bookings & Trip History" />
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          <TranslatedText text="Submit new trip requests, monitor quote status & payment progress, or manage cancellations." />
        </p>
      </div>
      <CustomerBookingsClient initialBookings={JSON.parse(JSON.stringify(bookings))} />
    </div>
  );
}
