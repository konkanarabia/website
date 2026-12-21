import { requireAdmin } from '@/lib/auth';
import { getAdminCmsData } from '@/app/actions/admin-hub';
import AdminCmsClient from '@/components/admin/AdminCmsClient';

export const dynamic = 'force-dynamic';

export default async function AdminCmsPage() {
  await requireAdmin();
  const data = await getAdminCmsData();

  return (
    <AdminCmsClient
      initialPosts={data.posts}
      initialGallery={data.gallery}
      initialFeedback={data.feedbackList}
    />
  );
}
