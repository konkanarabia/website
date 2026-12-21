import dbConnect from '@/lib/mongodb';
import TravelDocument from '@/lib/models/TravelDocument';
import { requireCustomerPortalUser } from '@/lib/portal-auth';
import CustomerDocumentsClient from '@/components/portal/CustomerDocumentsClient';
import { TranslatedText } from '@/components/TranslatedText';

export default async function CustomerDocumentsPage() {
  const user = await requireCustomerPortalUser();
  await dbConnect();
  const docs = await TravelDocument.find({ userId: user.id })
    .select('-dataBase64')
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          <TranslatedText text="Travel Documents Vault" />
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          <TranslatedText text="Store validated passport scans, e-visas, travel insurance certificates, and resort vouchers securely." />
        </p>
      </div>
      <CustomerDocumentsClient initialDocs={JSON.parse(JSON.stringify(docs))} />
    </div>
  );
}
