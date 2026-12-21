import { requireAdmin } from '@/lib/auth';
import { getAllBookingsAndInvoicesAdmin } from '@/app/actions/admin-hub';
import AdminBookingsClient from '@/components/admin/AdminBookingsClient';

export const dynamic = 'force-dynamic';

export default async function AdminBookingsPage() {
  await requireAdmin();
  const data = await getAllBookingsAndInvoicesAdmin();

  return (
    <AdminBookingsClient
      initialBookings={data.bookings}
      initialInvoices={data.invoices}
    />
  );
}
