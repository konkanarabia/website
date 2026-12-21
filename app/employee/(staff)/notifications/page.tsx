import dbConnect from '@/lib/mongodb';
import PortalNotification from '@/lib/models/PortalNotification';
import { requirePortalRoles } from '@/lib/portal-auth';
import CustomerNotificationsClient from '@/components/portal/CustomerNotificationsClient';
import { TranslatedText } from '@/components/TranslatedText';

export default async function EmployeeNotificationsPage() {
  const user = await requirePortalRoles(['employee', 'manager', 'hr', 'admin']);
  await dbConnect();
  const notifications = await PortalNotification.find({ userId: user.id })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          <TranslatedText text="Internal Notifications" />
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          <TranslatedText text="Leave approval decisions, task assignments, and payslip alerts." />
        </p>
      </div>
      <CustomerNotificationsClient initialItems={JSON.parse(JSON.stringify(notifications))} />
    </div>
  );
}
