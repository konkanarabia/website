import { requireAdmin } from '@/lib/auth';
import { getPartnersAndTicketsAdmin } from '@/app/actions/admin-hub';
import AdminPartnersCrmClient from '@/components/admin/AdminPartnersCrmClient';

export const dynamic = 'force-dynamic';

export default async function AdminPartnersPage() {
  await requireAdmin();
  const data = await getPartnersAndTicketsAdmin();

  return (
    <AdminPartnersCrmClient
      initialPartners={data.partners}
      initialDocs={data.docs}
      initialTickets={data.tickets}
    />
  );
}
