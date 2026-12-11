import { redirect } from 'next/navigation';
import { getCurrentPortalUser } from '@/lib/portal-auth';
import CustomerPortalShell from '@/components/portal/CustomerPortalShell';

export const dynamic = 'force-dynamic';

export default async function CustomerMemberLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentPortalUser();
  if (!user) {
    redirect('/portal/login');
  }

  return (
    <CustomerPortalShell userName={user.name} userEmail={user.email}>
      {children}
    </CustomerPortalShell>
  );
}
