import dbConnect from '@/lib/mongodb';
import PerformanceReview from '@/lib/models/PerformanceReview';
import { requirePortalRoles } from '@/lib/portal-auth';
import EmployeePerformanceClient from '@/components/employee/EmployeePerformanceClient';
import { TranslatedText } from '@/components/TranslatedText';

export default async function EmployeePerformancePage() {
  const user = await requirePortalRoles(['employee', 'manager', 'hr', 'admin']);
  await dbConnect();

  const canGrade = ['manager', 'hr', 'admin'].includes(user.role);
  const reviews = await (canGrade
    ? PerformanceReview.find().sort({ createdAt: -1 }).limit(40).lean()
    : PerformanceReview.find({ userId: user.id }).sort({ createdAt: -1 }).lean());

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          <TranslatedText text="Performance Management" />
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          <TranslatedText text="Submit periodic goal reflections; Managers & HR record structured appraisal feedback." />
        </p>
      </div>
      <EmployeePerformanceClient
        initialReviews={JSON.parse(JSON.stringify(reviews))}
        canGrade={canGrade}
      />
    </div>
  );
}
