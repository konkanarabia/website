import dbConnect from '@/lib/mongodb';
import PortalNotification from '@/lib/models/PortalNotification';
import { requireCustomerPortalUser } from '@/lib/portal-auth';
import CustomerNotificationsClient from '@/components/portal/CustomerNotificationsClient';
import { TranslatedText } from '@/components/TranslatedText';

export default async function CustomerNotificationsPage() {
  const user = await requireCustomerPortalUser();
  await dbConnect();
  const notifications = await PortalNotification.find({ userId: user.id })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          <TranslatedText text="Notifications" />
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          <TranslatedText text="Booking updates, invoice alerts, and support replies." />
        </p>
      </div>
      <CustomerNotificationsClient initialItems={JSON.parse(JSON.stringify(notifications))} />
    </div>
  );
}
