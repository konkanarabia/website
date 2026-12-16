import { requireAdmin } from '@/lib/auth';
import { getAllTeamMembersAdmin } from '@/app/actions/team';
import AdminTeamClient from '@/components/admin/AdminTeamClient';

export const dynamic = 'force-dynamic';

export default async function AdminTeamPage() {
  await requireAdmin();
  const members = await getAllTeamMembersAdmin();

  return <AdminTeamClient initialMembers={members} />;
}
