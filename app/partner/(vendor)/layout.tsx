import { redirect } from 'next/navigation';
import dbConnect from '@/lib/mongodb';
import PartnerProfile from '@/lib/models/PartnerProfile';
import { getCurrentPortalUser } from '@/lib/portal-auth';
import PartnerPortalShell from '@/components/partner/PartnerPortalShell';

export const dynamic = 'force-dynamic';

export default async function PartnerVendorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentPortalUser();
  if (!user || !['partner', 'admin'].includes(user.role)) {
    redirect('/partner/login');
  }

  await dbConnect();
  const profile: any = await PartnerProfile.findOne({ userId: user.id }).lean();

  return (
    <PartnerPortalShell
      companyName={profile?.companyName || user.name}
      partnerType={profile?.partnerType || user.designation || 'Partner'}
      applicationStatus={profile?.applicationStatus || 'approved'}
    >
      {children}
    </PartnerPortalShell>
  );
}
