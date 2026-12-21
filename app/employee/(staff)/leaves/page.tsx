import dbConnect from '@/lib/mongodb';
import LeaveRequest from '@/lib/models/LeaveRequest';
import { requirePortalRoles } from '@/lib/portal-auth';
import EmployeeLeavesClient from '@/components/employee/EmployeeLeavesClient';
import { TranslatedText } from '@/components/TranslatedText';

export default async function EmployeeLeavesPage() {
  const user = await requirePortalRoles(['employee', 'manager', 'hr', 'admin']);
  await dbConnect();

  const canApprove = ['manager', 'hr', 'admin'].includes(user.role);
  const [myLeaves, approvalQueue] = await Promise.all([
    LeaveRequest.find({ userId: user.id }).sort({ createdAt: -1 }).lean(),
    canApprove ? LeaveRequest.find({ status: 'pending' }).sort({ createdAt: 1 }).lean() : Promise.resolve([]),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          <TranslatedText text="Leave Management & Approvals" />
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          <TranslatedText text="Submit casual, sick, or earned leave applications. Managers & HR review team approvals directly below." />
        </p>
      </div>
      <EmployeeLeavesClient
        myLeavesInitial={JSON.parse(JSON.stringify(myLeaves))}
        approvalQueueInitial={JSON.parse(JSON.stringify(approvalQueue))}
        canApprove={canApprove}
      />
    </div>
  );
}
