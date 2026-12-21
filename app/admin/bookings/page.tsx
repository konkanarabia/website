import { requireAdmin } from '@/lib/auth';
import { getAllBookingsAndInvoicesAdmin } from '@/app/actions/admin-hub';
import AdminBookingsClient from '@/components/admin/AdminBookingsClient';
import { TranslatedText } from '@/components/TranslatedText';

export const dynamic = 'force-dynamic';

export default async function AdminBookingsPage() {
  await requireAdmin();
  const data = await getAllBookingsAndInvoicesAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          <TranslatedText text="Bookings, Invoices & Refund Management" />
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          <TranslatedText text="Update reservation statuses, track payments or refunds, and issue customer GST/receipt invoices." />
        </p>
      </div>
      <AdminBookingsClient
        initialBookings={data.bookings}
        initialInvoices={data.invoices}
      />
    </div>
  );
}
