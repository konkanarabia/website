import { requireAdmin } from '@/lib/auth';
import { getPartnersAndTicketsAdmin } from '@/app/actions/admin-hub';
import AdminPartnersCrmClient from '@/components/admin/AdminPartnersCrmClient';
import { TranslatedText } from '@/components/TranslatedText';

export const dynamic = 'force-dynamic';

export default async function AdminPartnersPage() {
  await requireAdmin();
  const data = await getPartnersAndTicketsAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          <TranslatedText text="Partners, Vendor Compliance & CRM Support" />
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          <TranslatedText text="Approve vendor onboarding applications, dispatch customer enquiries to partners, and respond to portal support tickets." />
        </p>
      </div>
      <AdminPartnersCrmClient
        initialPartners={data.partners}
        initialDocs={data.docs}
        initialTickets={data.tickets}
      />
    </div>
  );
}
