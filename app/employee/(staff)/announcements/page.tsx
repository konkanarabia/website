import dbConnect from '@/lib/mongodb';
import Announcement from '@/lib/models/Announcement';
import { requirePortalRoles } from '@/lib/portal-auth';
import EmployeeAnnouncementsClient from '@/components/employee/EmployeeAnnouncementsClient';
import { TranslatedText } from '@/components/TranslatedText';

export default async function EmployeeAnnouncementsPage() {
  const user = await requirePortalRoles(['employee', 'manager', 'hr', 'admin']);
  await dbConnect();

  const items = await Announcement.find().sort({ isPinned: -1, createdAt: -1 }).limit(30).lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          <TranslatedText text="Company Announcements" />
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          <TranslatedText text="Internal HR policies, operations updates, and KonkanArabia staff circulars." />
        </p>
      </div>
      <EmployeeAnnouncementsClient
        initialItems={JSON.parse(JSON.stringify(items))}
        canPublish={['hr', 'admin'].includes(user.role)}
      />
    </div>
  );
}
