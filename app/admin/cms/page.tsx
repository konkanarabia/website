import { requireAdmin } from '@/lib/auth';
import { getAdminCmsData } from '@/app/actions/admin-hub';
import AdminCmsClient from '@/components/admin/AdminCmsClient';
import { TranslatedText } from '@/components/TranslatedText';

export const dynamic = 'force-dynamic';

export default async function AdminCmsPage() {
  await requireAdmin();
  const data = await getAdminCmsData();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          <TranslatedText text="CMS, Gallery, Feedback & Portal Broadcasts" />
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          <TranslatedText text="Publish blog posts, company news, press releases, curated gallery photos, moderate customer feedback, and broadcast notifications." />
        </p>
      </div>
      <AdminCmsClient
        initialPosts={data.posts}
        initialGallery={data.gallery}
        initialFeedback={data.feedbackList}
      />
    </div>
  );
}
