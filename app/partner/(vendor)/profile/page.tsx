import dbConnect from '@/lib/mongodb';
import PartnerProfile from '@/lib/models/PartnerProfile';
import { requirePortalRoles } from '@/lib/portal-auth';
import PartnerProfileClient from '@/components/partner/PartnerProfileClient';
import { TranslatedText } from '@/components/TranslatedText';

export default async function PartnerProfilePage() {
  const user = await requirePortalRoles(['partner', 'admin']);
  await dbConnect();
  const profile: any = await PartnerProfile.findOne({ userId: user.id }).lean();

  const initial = profile || {
    partnerRef: 'ADMIN-TEST',
    companyName: user.name,
    contactName: user.name,
    email: user.email,
    phone: user.phone || '+91 9370528517',
    partnerType: user.designation || 'Business Partners',
    city: user.city || 'Navi Mumbai',
    country: user.country || 'India',
    summary: 'Authorized partner account',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          <TranslatedText text="Partner Profile Management" />
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          <TranslatedText text="Keep trade registration numbers, contact phone, and operating summary up to date." />
        </p>
      </div>
      <PartnerProfileClient initialProfile={JSON.parse(JSON.stringify(initial))} />
    </div>
  );
}
