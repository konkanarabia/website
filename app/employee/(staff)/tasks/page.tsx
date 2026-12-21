import dbConnect from '@/lib/mongodb';
import EmployeeTask from '@/lib/models/EmployeeTask';
import User from '@/lib/models/User';
import { requirePortalRoles } from '@/lib/portal-auth';
import EmployeeTasksClient from '@/components/employee/EmployeeTasksClient';
import { TranslatedText } from '@/components/TranslatedText';

export default async function EmployeeTasksPage() {
  const user = await requirePortalRoles(['employee', 'manager', 'hr', 'admin']);
  await dbConnect();

  const canAssignTeam = ['manager', 'hr', 'admin'].includes(user.role);
  const [tasks, staffList] = await Promise.all([
    canAssignTeam
      ? EmployeeTask.find().sort({ createdAt: -1 }).limit(60).lean()
      : EmployeeTask.find({ assignedToUserId: user.id }).sort({ createdAt: -1 }).lean(),
    canAssignTeam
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
          <TranslatedText text="Task Management" />
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          <TranslatedText text="Track workflow assignments across travel packaging, fleet dispatch, and hospitality operations." />
        </p>
      </div>
      <EmployeeTasksClient
        initialTasks={JSON.parse(JSON.stringify(tasks))}
        staffOptions={staffList.map((s: any) => ({ id: String(s._id), name: String(s.name) }))}
        canAssignTeam={canAssignTeam}
      />
    </div>
  );
}
