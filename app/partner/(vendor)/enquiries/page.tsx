import dbConnect from '@/lib/mongodb';
import PartnerEnquiry from '@/lib/models/PartnerEnquiry';
import { requirePortalRoles } from '@/lib/portal-auth';
import PartnerEnquiriesClient from '@/components/partner/PartnerEnquiriesClient';
import { TranslatedText } from '@/components/TranslatedText';

export default async function PartnerEnquiriesPage() {
  const user = await requirePortalRoles(['partner', 'admin']);
  await dbConnect();
  const enquiries = await PartnerEnquiry.find({ partnerUserId: user.id })
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          <TranslatedText text="Partner Enquiry Management" />
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          <TranslatedText text="Respond with availability and rates for travel requests routed to your inventory." />
        </p>
      </div>
      <PartnerEnquiriesClient initialEnquiries={JSON.parse(JSON.stringify(enquiries))} />
    </div>
  );
}
