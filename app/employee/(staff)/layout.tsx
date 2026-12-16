import { redirect } from 'next/navigation';
import { getCurrentPortalUser } from '@/lib/portal-auth';
import EmployeePortalShell from '@/components/employee/EmployeePortalShell';

export const dynamic = 'force-dynamic';

export default async function EmployeeStaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentPortalUser();
  if (!user || !['employee', 'manager', 'hr', 'admin'].includes(user.role)) {
    redirect('/employee/login');
  }

  return (
    <EmployeePortalShell
      userName={user.name}
      userRole={user.role}
      department={user.department}
    >
      {children}
    </EmployeePortalShell>
  );
}
