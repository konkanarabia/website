import dbConnect from '@/lib/mongodb';
import EmployeeDocument from '@/lib/models/EmployeeDocument';
import User from '@/lib/models/User';
import { requirePortalRoles } from '@/lib/portal-auth';
import EmployeeDocumentsClient from '@/components/employee/EmployeeDocumentsClient';
import { TranslatedText } from '@/components/TranslatedText';

export default async function EmployeeDocumentsPage() {
  const user = await requirePortalRoles(['employee', 'manager', 'hr', 'admin']);
  await dbConnect();

  const canUploadForOthers = ['hr', 'admin'].includes(user.role);
  const [docs, staffList] = await Promise.all([
    canUploadForOthers
      ? EmployeeDocument.find().select('-dataBase64').sort({ createdAt: -1 }).limit(60).lean()
      : EmployeeDocument.find({ userId: user.id }).select('-dataBase64').sort({ createdAt: -1 }).lean(),
    canUploadForOthers
      ? User.find({ role: { $in: ['employee', 'manager', 'hr'] }, status: 'active' })
          .select('_id name')
          .sort({ name: 1 })
          .lean()
      : Promise.resolve([]),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          <TranslatedText text="Employee Documents" />
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          <TranslatedText text="Private staff IDs, appointment letters, NDAs, and certifications. Access restricted strictly to owner and HR." />
        </p>
      </div>
      <EmployeeDocumentsClient
        initialDocs={JSON.parse(JSON.stringify(docs))}
        staffOptions={staffList.map((s: any) => ({ id: String(s._id), name: String(s.name) }))}
        canUploadForOthers={canUploadForOthers}
      />
    </div>
  );
}
