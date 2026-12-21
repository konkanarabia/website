import dbConnect from '@/lib/mongodb';
import PayrollRecord from '@/lib/models/PayrollRecord';
import User from '@/lib/models/User';
import { requirePortalRoles } from '@/lib/portal-auth';
import EmployeePayrollClient from '@/components/employee/EmployeePayrollClient';
import { TranslatedText } from '@/components/TranslatedText';

export default async function EmployeePayrollPage() {
  const user = await requirePortalRoles(['employee', 'manager', 'hr', 'admin']);
  await dbConnect();

  const canGenerate = ['hr', 'admin'].includes(user.role);
  const [payslips, staffList] = await Promise.all([
    canGenerate
      ? PayrollRecord.find().sort({ monthLabel: -1, createdAt: -1 }).limit(50).lean()
      : PayrollRecord.find({ userId: user.id }).sort({ monthLabel: -1 }).lean(),
    canGenerate
      ? User.find({ role: { $in: ['employee', 'manager', 'hr'] }, status: 'active' })
          .select('_id name department')
          .sort({ name: 1 })
          .lean()
      : Promise.resolve([]),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          <TranslatedText text="Payroll & Payslips" />
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          <TranslatedText text="Inspect monthly payslips and net disbursements. Issuing payslips is restricted strictly to HR and Administrators." />
        </p>
      </div>
      <EmployeePayrollClient
        myPayslipsInitial={JSON.parse(JSON.stringify(payslips))}
        staffOptions={staffList.map((s: any) => ({
          id: String(s._id),
          name: String(s.name),
          department: s.department ? String(s.department) : undefined,
        }))}
        canGenerate={canGenerate}
      />
    </div>
  );
}
