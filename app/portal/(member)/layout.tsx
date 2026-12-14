import { redirect } from 'next/navigation';
import { requireCustomerPortalUser } from '@/lib/portal-auth';
import CustomerPortalShell from '@/components/portal/CustomerPortalShell';

export const dynamic = 'force-dynamic';

export default async function CustomerMemberLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let user;
  try {
    user = await requireCustomerPortalUser();
  } catch {
    redirect('/portal/login');
  }

  return (
    <CustomerPortalShell userName={user.name} userEmail={user.email}>
      {children}
    </CustomerPortalShell>
  );
}
