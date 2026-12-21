import { requirePortalRoles } from '@/lib/portal-auth';
import CustomerProfileClient from '@/components/portal/CustomerProfileClient';
import { TranslatedText } from '@/components/TranslatedText';

export default async function EmployeeProfilePage() {
  const user = await requirePortalRoles(['employee', 'manager', 'hr', 'admin']);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          <TranslatedText text="My Employee Profile" />
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          <TranslatedText text="Role-assigned corporate identity and personal contact updates." />
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 max-w-2xl grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
        <div>
          <p className="text-xs font-bold uppercase text-slate-400"><TranslatedText text="Role" /></p>
          <p className="font-bold text-[#004e7c] uppercase"><TranslatedText text={user.role} /></p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase text-slate-400"><TranslatedText text="Employee Code" /></p>
          <p className="font-mono font-bold text-slate-900">{user.employeeCode || <TranslatedText text="Assigned by HR" />}</p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase text-slate-400"><TranslatedText text="Department" /></p>
          <p className="font-bold text-slate-900">{user.department || <TranslatedText text="General" />}</p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase text-slate-400"><TranslatedText text="Designation" /></p>
          <p className="font-bold text-slate-900">{user.designation || <TranslatedText text="Staff Member" />}</p>
        </div>
      </div>

      <CustomerProfileClient initialUser={user} />
    </div>
  );
}
