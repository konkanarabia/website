import { requireAdmin } from '@/lib/auth';
import { getAllJobPostingsAdmin, getJobApplicationsAdmin } from '@/app/actions/careers';
import AdminCareersClient from '@/components/admin/AdminCareersClient';

export const dynamic = 'force-dynamic';

export default async function AdminCareersPage() {
  await requireAdmin();
  const [jobs, applications] = await Promise.all([
    getAllJobPostingsAdmin(),
    getJobApplicationsAdmin(),
  ]);

  return (
    <AdminCareersClient
      initialJobs={jobs}
      initialApplications={applications}
    />
  );
}
