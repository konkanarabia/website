import dbConnect from '@/lib/mongodb';
import PartnerService from '@/lib/models/PartnerService';
import PartnerProfile from '@/lib/models/PartnerProfile';
import { requirePortalRoles } from '@/lib/portal-auth';
import PartnerServicesClient from '@/components/partner/PartnerServicesClient';
import { TranslatedText } from '@/components/TranslatedText';

export default async function PartnerServicesPage() {
  const user = await requirePortalRoles(['partner', 'admin']);
  await dbConnect();
  const [services, profile] = await Promise.all([
    PartnerService.find({ userId: user.id }).sort({ createdAt: -1 }).lean(),
    PartnerProfile.findOne({ userId: user.id }).select('partnerType').lean(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          <TranslatedText text="Service & Inventory Management" />
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          <TranslatedText text="List room categories, fleet routes, restaurant offerings, or package allocations for contracting." />
        </p>
      </div>
      <PartnerServicesClient
        initialServices={JSON.parse(JSON.stringify(services))}
        defaultCategory={(profile as any)?.partnerType || 'Hospitality'}
      />
    </div>
  );
}
