import dbConnect from '@/lib/mongodb';
import CustomerFeedback from '@/lib/models/CustomerFeedback';
import { requireCustomerPortalUser } from '@/lib/portal-auth';
import CustomerFeedbackClient from '@/components/portal/CustomerFeedbackClient';
import { TranslatedText } from '@/components/TranslatedText';

export default async function CustomerFeedbackPage() {
  const user = await requireCustomerPortalUser();
  await dbConnect();
  const feedbackList = await CustomerFeedback.find({ userId: user.id })
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          <TranslatedText text="Customer Feedback" />
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          <TranslatedText text="Rate your journey, hotel stay, PedneCar transfer, or travel specialist experience." />
        </p>
      </div>
      <CustomerFeedbackClient initialItems={JSON.parse(JSON.stringify(feedbackList))} />
    </div>
  );
}
