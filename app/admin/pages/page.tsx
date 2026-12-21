import { requireAdmin } from '@/lib/auth';
import { getAllSiteContentAdmin } from '@/app/actions/site-content';
import AdminPagesClient from '@/components/admin/AdminPagesClient';
import { TranslatedText } from '@/components/TranslatedText';

export const dynamic = 'force-dynamic';

export default async function AdminPagesPage() {
  await requireAdmin();
  const { sections, savedKeys } = await getAllSiteContentAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          <TranslatedText text="Pages & Corporate Content" />
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          <TranslatedText text="Edit your live Home Hero slides, FAQs, Office locations, Social links, Finance/CA/Bankers, Statutory registrations, Partners, About page, and Legal policies." />
        </p>
      </div>
      <AdminPagesClient initialSections={sections} initialSavedKeys={savedKeys} />
    </div>
  );
}
