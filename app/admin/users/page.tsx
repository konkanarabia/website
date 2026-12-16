import { requireAdmin } from '@/lib/auth';
import { getAllUsersAdmin } from '@/app/actions/admin-hub';
import AdminUsersClient from '@/components/admin/AdminUsersClient';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  await requireAdmin();
  const users = await getAllUsersAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Users, Employees &amp; Role Management
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Provision customers, employees, managers, HR officers, and partner portal accounts with
          role-based permissions and audit logging.
        </p>
      </div>
      <AdminUsersClient initialUsers={users} />
    </div>
  );
}
