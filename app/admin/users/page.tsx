import { requireAdmin } from '@/lib/auth';
import { getAllUsersAdmin } from '@/app/actions/admin-hub';
import AdminUsersClient from '@/components/admin/AdminUsersClient';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  await requireAdmin();
  const users = await getAllUsersAdmin();

  return <AdminUsersClient initialUsers={users} />;
}
