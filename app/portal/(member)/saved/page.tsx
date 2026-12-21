import dbConnect from '@/lib/mongodb';
import SavedItem from '@/lib/models/SavedItem';
import { requireCustomerPortalUser } from '@/lib/portal-auth';
import CustomerSavedClient from '@/components/portal/CustomerSavedClient';
import { TranslatedText } from '@/components/TranslatedText';

export default async function CustomerSavedPage() {
  const user = await requireCustomerPortalUser();
  await dbConnect();
  const items = await SavedItem.find({ userId: user.id }).sort({ createdAt: -1 }).lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          <TranslatedText text="Saved Destinations & Packages" />
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          <TranslatedText text="Your personal shortlist of holiday itineraries and coastal hospitality resorts." />
        </p>
      </div>
      <CustomerSavedClient initialItems={JSON.parse(JSON.stringify(items))} />
    </div>
  );
}
