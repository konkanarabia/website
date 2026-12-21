import { Mail, MapPin, Phone, Users } from 'lucide-react';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';
import { requirePortalRoles } from '@/lib/portal-auth';
import { TranslatedText } from '@/components/TranslatedText';

export default async function InternalEmployeeDirectoryPage() {
  await requirePortalRoles(['employee', 'manager', 'hr', 'admin']);
  await dbConnect();

  const staff = await User.find({
    role: { $in: ['employee', 'manager', 'hr', 'admin'] },
    status: 'active',
  })
    .select('name email phone city department designation employeeCode role')
    .sort({ department: 1, name: 1 })
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          <TranslatedText text="Internal Employee Directory" />
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          <TranslatedText text="Authenticated directory of active KonkanArabia staff, managers, and HR personnel" /> ({staff.length}).
        </p>
      </div>

      {staff.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-2 text-slate-500">
          <Users className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="font-semibold text-slate-700"><TranslatedText text="No active staff accounts listed." /></p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {staff.map((emp: any) => (
            <div key={String(emp._id)} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#004e7c]/10 text-[#004e7c] px-2.5 py-0.5 text-[10px] font-bold uppercase">
                  {emp.department || emp.role}
                </span>
                {emp.employeeCode && (
                  <span className="font-mono text-xs text-slate-400">{emp.employeeCode}</span>
                )}
              </div>
              <div>
                <h2 className="font-serif font-bold text-lg text-slate-900">{emp.name}</h2>
                <p className="text-xs font-semibold text-amber-700">{emp.designation || emp.role}</p>
              </div>
              <div className="space-y-1 text-xs text-slate-600 pt-2 border-t border-slate-100">
                <p className="flex items-center gap-1.5 break-all">
                  <Mail className="h-3.5 w-3.5 text-[#0066a1]" />
                  <span>{emp.email}</span>
                </p>
                {emp.phone && (
                  <p className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-amber-600" />
                    <span>{emp.phone}</span>
                  </p>
                )}
                {emp.city && (
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    <span>{emp.city}</span>
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
