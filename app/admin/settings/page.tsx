import { requireAdmin } from '@/lib/auth';
import { getSiteSettingsAdmin } from '@/app/actions/admin-hub';
import AdminSettingsClient from '@/components/admin/AdminSettingsClient';
import { TranslatedText } from '@/components/TranslatedText';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  await requireAdmin();
  const settings = await getSiteSettingsAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900"><TranslatedText text="Website Settings & Governance" /></h1>
        <p className="text-sm text-gray-500 mt-1">
          <TranslatedText text="Configure global support contacts, public announcement banners, currency display defaults, and legal counsel review confirmation." />
        </p>
      </div>
      <AdminSettingsClient initialSettings={settings} />
    </div>
  );
}
