import dbConnect from '@/lib/mongodb';
import PartnerDocument from '@/lib/models/PartnerDocument';
import { requirePortalRoles } from '@/lib/portal-auth';
import PartnerDocumentsClient from '@/components/partner/PartnerDocumentsClient';
import { TranslatedText } from '@/components/TranslatedText';

export default async function PartnerDocumentsPage() {
  const user = await requirePortalRoles(['partner', 'admin']);
  await dbConnect();
  const docs = await PartnerDocument.find({ userId: user.id })
    .select('-dataBase64')
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          <TranslatedText text="Compliance & Document Submission" />
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          <TranslatedText text="Upload GST certificates, state tourism licenses, vehicle commercial permits, or FSSAI documents." />
        </p>
      </div>
      <PartnerDocumentsClient initialDocs={JSON.parse(JSON.stringify(docs))} />
    </div>
  );
}
